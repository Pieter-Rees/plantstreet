import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { UserRole } from '@prisma/client';
import { SellersService } from './sellers.service';
import { PrismaService } from '../prisma/prisma.service';
import { StripeConnectService } from '../stripe/stripe-connect.service';

describe('SellersService', () => {
  let service: SellersService;
  const prisma = {
    sellerProfile: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    sellerApplication: { findUnique: jest.fn(), upsert: jest.fn(), update: jest.fn() },
    shippingProfile: { upsert: jest.fn() },
    follow: { upsert: jest.fn() },
    $transaction: jest.fn(),
  };
  const stripeConnect = {
    ensureConnectAccount: jest.fn(),
    createAccountLink: jest.fn(),
  };

  const buyer = { id: 'u1', email: 'a@b.eu', role: UserRole.buyer } as const;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SellersService,
        { provide: PrismaService, useValue: prisma },
        { provide: StripeConnectService, useValue: stripeConnect },
      ],
    }).compile();
    service = module.get(SellersService);
  });

  it('submits seller application', async () => {
    prisma.sellerProfile.findUnique.mockResolvedValue(null);
    prisma.sellerApplication.findUnique.mockResolvedValue(null);
    prisma.sellerApplication.upsert.mockResolvedValue({ id: 'app-1', status: 'pending' });

    const app = await service.apply(buyer, {
      shopName: 'Plants NL',
      countryCode: 'nl',
      businessType: 'individual',
    });

    expect(app.status).toBe('pending');
  });

  it('throws when already a seller', async () => {
    prisma.sellerProfile.findUnique.mockResolvedValue({ id: 'sp1' });
    await expect(
      service.apply(buyer, {
        shopName: 'Plants NL',
        countryCode: 'NL',
        businessType: 'individual',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws when application pending', async () => {
    prisma.sellerProfile.findUnique.mockResolvedValue(null);
    prisma.sellerApplication.findUnique.mockResolvedValue({ status: 'pending' });
    await expect(
      service.apply(buyer, {
        shopName: 'Plants NL',
        countryCode: 'NL',
        businessType: 'individual',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('returns seller by slug', async () => {
    prisma.sellerProfile.findUnique.mockResolvedValue({ slug: 'plants-nl', shopName: 'Plants NL' });
    const seller = await service.getSellerBySlug('plants-nl');
    expect(seller.shopName).toBe('Plants NL');
  });

  it('throws when seller slug unknown', async () => {
    prisma.sellerProfile.findUnique.mockResolvedValue(null);
    await expect(service.getSellerBySlug('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws when my seller profile missing', async () => {
    prisma.sellerProfile.findUnique.mockResolvedValue(null);
    await expect(service.getMySellerProfile('u1')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('returns my seller profile', async () => {
    prisma.sellerProfile.findUnique.mockResolvedValue({ id: 'sp1', userId: 'u1' });
    const profile = await service.getMySellerProfile('u1');
    expect(profile.id).toBe('sp1');
  });

  it('blocks connect onboarding in vacation mode', async () => {
    prisma.sellerProfile.findUnique.mockResolvedValue({
      id: 'sp1',
      vacationMode: true,
      stripeOnboardingComplete: false,
    });
    await expect(service.createConnectOnboardingLink('u1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('creates connect onboarding link', async () => {
    prisma.sellerProfile.findUnique.mockResolvedValue({
      id: 'sp1',
      vacationMode: false,
    });
    stripeConnect.ensureConnectAccount.mockResolvedValue('acct_1');
    stripeConnect.createAccountLink.mockResolvedValue('https://stripe.test/onboard');

    const result = await service.createConnectOnboardingLink('u1');
    expect(result.url).toContain('stripe');
  });

  it('updates store settings', async () => {
    prisma.sellerProfile.findUnique.mockResolvedValue({ id: 'sp1', userId: 'u1' });
    prisma.sellerProfile.update.mockResolvedValue({});
    prisma.shippingProfile.upsert.mockResolvedValue({});
    prisma.sellerProfile.findUnique
      .mockResolvedValueOnce({ id: 'sp1', userId: 'u1' })
      .mockResolvedValueOnce({ id: 'sp1', vacationMode: true });

    await service.updateStoreSettings('u1', {
      vacationMode: true,
      shippingProfile: {
        shipFromLine1: 'Street',
        shipFromCity: 'AMS',
        shipFromPostal: '1011',
        shipFromCountry: 'NL',
      },
    });

    expect(prisma.shippingProfile.upsert).toHaveBeenCalled();
  });

  it('follows seller', async () => {
    prisma.follow.upsert.mockResolvedValue({ followerId: 'u1', sellerId: 'sp1' });
    const follow = await service.followSeller('u1', 'sp1');
    expect(follow.sellerId).toBe('sp1');
  });

  it('throws when approving missing application', async () => {
    prisma.sellerApplication.findUnique.mockResolvedValue(null);
    await expect(service.approveApplication('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('approves application in transaction', async () => {
    prisma.sellerApplication.findUnique.mockResolvedValue({
      id: 'app-1',
      userId: 'u1',
      shopName: 'Plants NL',
      countryCode: 'NL',
      description: null,
    });
    prisma.sellerProfile.findUnique.mockResolvedValue(null);
    prisma.$transaction.mockImplementation(async (fn) =>
      fn({
        sellerApplication: { update: jest.fn() },
        user: { update: jest.fn() },
        sellerProfile: {
          create: jest.fn().mockResolvedValue({ id: 'sp1', slug: 'plants-nl' }),
        },
      }),
    );

    const profile = await service.approveApplication('app-1');
    expect(profile.slug).toBe('plants-nl');
  });
});
