import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateListingInput } from '@plantstreet/shared';
import { PrismaService } from '../prisma/prisma.service';
import { SellersService } from '../sellers/sellers.service';

@Injectable()
export class CatalogService {
  constructor(
    private prisma: PrismaService,
    private sellersService: SellersService,
  ) {}

  async createListing(userId: string, input: CreateListingInput, imageUrls: string[] = []) {
    const seller = await this.sellersService.getMySellerProfile(userId);
    const listing = await this.prisma.listing.create({
      data: {
        sellerId: seller.id,
        title: input.title,
        description: input.description,
        priceCents: input.priceCents,
        quantity: input.quantity,
        quantityAvailable: input.quantity,
        category: input.category,
        allowsLocalPickup: input.allowsLocalPickup,
        shippingPriceCents: input.shippingPriceCents ?? 0,
        images: {
          create: imageUrls.map((url, index) => ({ url, sortOrder: index })),
        },
      },
      include: { images: true },
    });
    return listing;
  }

  async updateListing(userId: string, listingId: string, data: Partial<CreateListingInput>) {
    const listing = await this.getListingForSeller(userId, listingId);
    return this.prisma.listing.update({
      where: { id: listing.id },
      data: {
        title: data.title,
        description: data.description,
        priceCents: data.priceCents,
        quantity: data.quantity,
        quantityAvailable: data.quantity,
        category: data.category,
        allowsLocalPickup: data.allowsLocalPickup,
        shippingPriceCents: data.shippingPriceCents,
      },
      include: { images: true },
    });
  }

  async listSellerListings(userId: string) {
    const seller = await this.sellersService.getMySellerProfile(userId);
    return this.prisma.listing.findMany({
      where: { sellerId: seller.id },
      include: { images: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getListing(listingId: string) {
    const listing = await this.prisma.listing.findUnique({
      where: { id: listingId },
      include: { images: true, seller: true },
    });
    if (!listing || !listing.isActive) {
      throw new NotFoundException('Listing not found');
    }
    return listing;
  }

  async browseListings(page = 1, pageSize = 20) {
    const skip = (page - 1) * pageSize;
    const [items, total] = await Promise.all([
      this.prisma.listing.findMany({
        where: { isActive: true, quantityAvailable: { gt: 0 } },
        include: { images: true, seller: { select: { shopName: true, slug: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      this.prisma.listing.count({ where: { isActive: true, quantityAvailable: { gt: 0 } } }),
    ]);
    return { items, total, page, pageSize };
  }

  private async getListingForSeller(userId: string, listingId: string) {
    const seller = await this.sellersService.getMySellerProfile(userId);
    const listing = await this.prisma.listing.findFirst({
      where: { id: listingId, sellerId: seller.id },
    });
    if (!listing) {
      throw new ForbiddenException('Listing not found or not owned by seller');
    }
    return listing;
  }
}
