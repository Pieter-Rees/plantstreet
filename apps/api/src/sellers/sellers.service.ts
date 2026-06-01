import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SellerApplicationInput } from '@plantstreet/shared';
import { User, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { StripeConnectService } from '../stripe/stripe-connect.service';
import { slugifyShopName } from '../utils/slug';

@Injectable()
export class SellersService {
  constructor(
    private prisma: PrismaService,
    private stripeConnect: StripeConnectService,
  ) {}

  async apply(user: User, input: SellerApplicationInput) {
    const existingProfile = await this.prisma.sellerProfile.findUnique({
      where: { userId: user.id },
    });
    if (existingProfile) {
      throw new ConflictException('Already a seller');
    }
    const existing = await this.prisma.sellerApplication.findUnique({
      where: { userId: user.id },
    });
    if (existing?.status === 'pending') {
      throw new ConflictException('Application already pending');
    }
    return this.prisma.sellerApplication.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        shopName: input.shopName,
        countryCode: input.countryCode.toUpperCase(),
        businessType: input.businessType,
        description: input.description,
      },
      update: {
        shopName: input.shopName,
        countryCode: input.countryCode.toUpperCase(),
        businessType: input.businessType,
        description: input.description,
        status: 'pending',
      },
    });
  }

  async approveApplication(applicationId: string) {
    const application = await this.prisma.sellerApplication.findUnique({
      where: { id: applicationId },
      include: { user: true },
    });
    if (!application) {
      throw new NotFoundException('Application not found');
    }
    const slug = await this.ensureUniqueSlug(slugifyShopName(application.shopName));
    const sellerProfile = await this.prisma.$transaction(async (tx) => {
      await tx.sellerApplication.update({
        where: { id: applicationId },
        data: { status: 'approved', reviewedAt: new Date() },
      });
      await tx.user.update({
        where: { id: application.userId },
        data: { role: UserRole.seller },
      });
      return tx.sellerProfile.create({
        data: {
          userId: application.userId,
          shopName: application.shopName,
          slug,
          countryCode: application.countryCode,
          description: application.description,
        },
      });
    });
    return sellerProfile;
  }

  async getSellerBySlug(slug: string) {
    const seller = await this.prisma.sellerProfile.findUnique({
      where: { slug },
      include: {
        user: { select: { displayName: true } },
        listings: { where: { isActive: true }, take: 20, include: { images: true } },
        liveShows: {
          where: { status: { in: ['scheduled', 'live'] } },
          orderBy: { scheduledAt: 'asc' },
          take: 5,
        },
      },
    });
    if (!seller) {
      throw new NotFoundException('Seller not found');
    }
    return seller;
  }

  async getMySellerProfile(userId: string) {
    const profile = await this.prisma.sellerProfile.findUnique({
      where: { userId },
      include: { shippingProfile: true },
    });
    if (!profile) {
      throw new NotFoundException('Seller profile not found');
    }
    return profile;
  }

  async updateStoreSettings(
    userId: string,
    data: {
      vacationMode?: boolean;
      returnPolicy?: string;
      shippingProfile?: {
        shipFromLine1: string;
        shipFromCity: string;
        shipFromPostal: string;
        shipFromCountry: string;
        euZonesJson?: string;
      };
    },
  ) {
    const profile = await this.getMySellerProfile(userId);
    if (data.vacationMode !== undefined || data.returnPolicy !== undefined) {
      await this.prisma.sellerProfile.update({
        where: { id: profile.id },
        data: {
          vacationMode: data.vacationMode,
          returnPolicy: data.returnPolicy,
        },
      });
    }
    if (data.shippingProfile) {
      await this.prisma.shippingProfile.upsert({
        where: { sellerId: profile.id },
        create: { sellerId: profile.id, ...data.shippingProfile },
        update: data.shippingProfile,
      });
    }
    return this.getMySellerProfile(userId);
  }

  async createConnectOnboardingLink(userId: string) {
    const profile = await this.getMySellerProfile(userId);
    if (profile.vacationMode) {
      throw new BadRequestException('Cannot onboard while in vacation mode');
    }
    const accountId = await this.stripeConnect.ensureConnectAccount(profile);
    const url = await this.stripeConnect.createAccountLink(accountId);
    return { url, accountId };
  }

  async followSeller(followerId: string, sellerId: string) {
    return this.prisma.follow.upsert({
      where: { followerId_sellerId: { followerId, sellerId } },
      create: { followerId, sellerId },
      update: {},
    });
  }

  private async ensureUniqueSlug(base: string): Promise<string> {
    let slug = base;
    let counter = 1;
    while (await this.prisma.sellerProfile.findUnique({ where: { slug } })) {
      slug = `${base}-${counter++}`;
    }
    return slug;
  }
}
