import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { LiveAuctionStatus, LiveShowStatus } from '@prisma/client';
import { CheckoutService } from '../checkout/checkout.service';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { SellersService } from '../sellers/sellers.service';
import { LiveAuctionService } from './live-auction.service';

describe('LiveAuctionService', () => {
  let service: LiveAuctionService;

  const prisma = {
    liveAuction: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    liveShow: { findUnique: jest.fn(), findFirst: jest.fn() },
    listing: { findFirst: jest.fn() },
    liveBid: { create: jest.fn() },
    $transaction: jest.fn(),
  };
  const sellersService = { getMySellerProfile: jest.fn() };
  const checkoutService = { createCheckout: jest.fn() };
  const redis = { publish: jest.fn() };

  const openAuction = {
    id: 'auction-1',
    liveShowId: 'show-1',
    listingId: 'listing-1',
    status: LiveAuctionStatus.open,
    startPriceCents: 2000,
    currentBidCents: null,
    bidIncrementCents: 500,
    buyNowPriceCents: 9000,
    highBidderId: null,
    listing: { id: 'listing-1', title: 'Plant' },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LiveAuctionService,
        { provide: PrismaService, useValue: prisma },
        { provide: SellersService, useValue: sellersService },
        { provide: CheckoutService, useValue: checkoutService },
        { provide: RedisService, useValue: redis },
      ],
    }).compile();
    service = module.get(LiveAuctionService);
  });

  it('returns active auction', async () => {
    prisma.liveAuction.findFirst.mockResolvedValue(openAuction);
    const auction = await service.getActiveAuction('show-1');
    expect(auction?.id).toBe('auction-1');
  });

  it('starts an auction during a live show', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.liveShow.findFirst.mockResolvedValue({
      id: 'show-1',
      sellerId: 'sp1',
      status: LiveShowStatus.live,
    });
    prisma.liveAuction.findFirst.mockResolvedValue(null);
    prisma.listing.findFirst.mockResolvedValue({ id: 'listing-1' });
    prisma.liveAuction.create.mockResolvedValue({ id: 'auction-1', listing: { images: [] } });

    const auction = await service.startAuction('seller-1', 'show-1', {
      listingId: '00000000-0000-4000-8000-000000000001',
      startPriceCents: 2000,
      bidIncrementCents: 500,
      buyNowPriceCents: 9000,
    });

    expect(auction.id).toBe('auction-1');
    expect(redis.publish).toHaveBeenCalled();
  });

  it('rejects auction start when show is not live', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.liveShow.findFirst.mockResolvedValue({
      id: 'show-1',
      sellerId: 'sp1',
      status: LiveShowStatus.scheduled,
    });

    await expect(
      service.startAuction('seller-1', 'show-1', {
        listingId: '00000000-0000-4000-8000-000000000001',
        startPriceCents: 2000,
        bidIncrementCents: 500,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects auction start when another auction is open', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.liveShow.findFirst.mockResolvedValue({
      id: 'show-1',
      sellerId: 'sp1',
      status: LiveShowStatus.live,
    });
    prisma.liveAuction.findFirst.mockResolvedValue(openAuction);

    await expect(
      service.startAuction('seller-1', 'show-1', {
        listingId: '00000000-0000-4000-8000-000000000001',
        startPriceCents: 2000,
        bidIncrementCents: 500,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects auction start for foreign listing', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.liveShow.findFirst.mockResolvedValue({
      id: 'show-1',
      sellerId: 'sp1',
      status: LiveShowStatus.live,
    });
    prisma.liveAuction.findFirst.mockResolvedValue(null);
    prisma.listing.findFirst.mockResolvedValue(null);

    await expect(
      service.startAuction('seller-1', 'show-1', {
        listingId: '00000000-0000-4000-8000-000000000001',
        startPriceCents: 2000,
        bidIncrementCents: 500,
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('places a bid on an open auction', async () => {
    prisma.liveShow.findUnique.mockResolvedValue({ id: 'show-1', status: LiveShowStatus.live });
    prisma.liveAuction.findFirst.mockResolvedValue(openAuction);
    prisma.$transaction.mockImplementation(async (fn) =>
      fn({
        liveAuction: {
          update: jest.fn().mockResolvedValue({ ...openAuction, currentBidCents: 2000 }),
        },
        liveBid: {
          create: jest
            .fn()
            .mockResolvedValue({ id: 'bid-1', amountCents: 2000, user: { id: 'u1' } }),
        },
      }),
    );

    const result = await service.placeBid('bidder-1', 'show-1', { amountCents: 2000 });
    expect(result.bid.amountCents).toBe(2000);
  });

  it('rejects bids below the minimum', async () => {
    prisma.liveShow.findUnique.mockResolvedValue({ id: 'show-1', status: LiveShowStatus.live });
    prisma.liveAuction.findFirst.mockResolvedValue(openAuction);

    await expect(
      service.placeBid('bidder-1', 'show-1', { amountCents: 1000 }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('completes buy-now when bid meets buy-now price', async () => {
    prisma.liveShow.findUnique.mockResolvedValue({ id: 'show-1', status: LiveShowStatus.live });
    prisma.liveAuction.findFirst.mockResolvedValue(openAuction);
    prisma.liveAuction.findUnique.mockResolvedValue(openAuction);
    prisma.liveAuction.update.mockResolvedValue({ ...openAuction, status: LiveAuctionStatus.sold });
    checkoutService.createCheckout.mockResolvedValue({ orderId: 'order-1', devMode: true });

    const result = await service.placeBid('bidder-1', 'show-1', { amountCents: 9000 });
    expect(result.checkout.orderId).toBe('order-1');
  });

  it('supports explicit buy-now', async () => {
    prisma.liveAuction.findFirst.mockResolvedValue(openAuction);
    prisma.liveAuction.findUnique.mockResolvedValue(openAuction);
    prisma.liveAuction.update.mockResolvedValue({ ...openAuction, status: LiveAuctionStatus.sold });
    checkoutService.createCheckout.mockResolvedValue({ orderId: 'order-2', totalCents: 9000 });

    const result = await service.buyNow('buyer-1', 'show-1');
    expect(result.checkout.totalCents).toBe(9000);
  });

  it('rejects buy-now when unavailable', async () => {
    prisma.liveAuction.findFirst.mockResolvedValue({ ...openAuction, buyNowPriceCents: null });

    await expect(service.buyNow('buyer-1', 'show-1')).rejects.toBeInstanceOf(BadRequestException);
  });

  it('closes auction without bids', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.liveShow.findFirst.mockResolvedValue({ id: 'show-1', sellerId: 'sp1' });
    prisma.liveAuction.findFirst.mockResolvedValue(openAuction);
    prisma.liveAuction.update.mockResolvedValue({
      ...openAuction,
      status: LiveAuctionStatus.closed,
    });

    const result = await service.closeAuction('seller-1', 'show-1');
    expect(result.checkout).toBeNull();
    expect(result.auction.status).toBe(LiveAuctionStatus.closed);
  });

  it('awards winner when closing auction with bids', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.liveShow.findFirst.mockResolvedValue({ id: 'show-1', sellerId: 'sp1' });
    prisma.liveAuction.findFirst.mockResolvedValue({
      ...openAuction,
      currentBidCents: 2500,
      highBidderId: 'bidder-2',
    });
    prisma.liveAuction.findUnique.mockResolvedValue({
      ...openAuction,
      currentBidCents: 2500,
      highBidderId: 'bidder-2',
    });
    prisma.liveAuction.update.mockResolvedValue({
      ...openAuction,
      status: LiveAuctionStatus.sold,
      currentBidCents: 2500,
    });
    checkoutService.createCheckout.mockResolvedValue({ orderId: 'order-3' });

    const result = await service.closeAuction('seller-1', 'show-1');
    expect(result.checkout.orderId).toBe('order-3');
  });

  it('throws when no active auction exists', async () => {
    prisma.liveAuction.findFirst.mockResolvedValue(null);
    await expect(service.buyNow('buyer-1', 'show-1')).rejects.toBeInstanceOf(NotFoundException);
  });
});
