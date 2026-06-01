import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { LiveShowStatus } from '@prisma/client';
import { LiveService } from './live.service';
import { PrismaService } from '../prisma/prisma.service';
import { SellersService } from '../sellers/sellers.service';
import { RedisService } from '../redis/redis.service';

describe('LiveService', () => {
  let service: LiveService;
  const prisma = {
    liveShow: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      aggregate: jest.fn(),
    },
    listing: { findFirst: jest.fn() },
    liveShowProduct: { upsert: jest.fn(), update: jest.fn(), aggregate: jest.fn() },
  };
  const sellersService = { getMySellerProfile: jest.fn() };
  const liveStream = {
    createRoom: jest.fn(),
    getHostToken: jest.fn(),
    getViewerToken: jest.fn(),
    getHlsPlaybackUrl: jest.fn(),
  };
  const redis = { publish: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LiveService,
        { provide: PrismaService, useValue: prisma },
        { provide: SellersService, useValue: sellersService },
        { provide: 'LiveStreamProvider', useValue: liveStream },
        { provide: RedisService, useValue: redis },
      ],
    }).compile();
    service = module.get(LiveService);
  });

  it('throws when stripe onboarding incomplete', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({
      id: 'sp1',
      stripeOnboardingComplete: false,
    });
    await expect(
      service.scheduleShow('u1', {
        title: 'Sale',
        scheduledAt: new Date().toISOString(),
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('schedules a live show', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({
      id: 'sp1',
      stripeOnboardingComplete: true,
    });
    liveStream.createRoom.mockResolvedValue(undefined);
    prisma.liveShow.create.mockResolvedValue({ id: 'show-1', title: 'Sunday Sale' });

    const show = await service.scheduleShow('u1', {
      title: 'Sunday Sale',
      scheduledAt: new Date().toISOString(),
    });

    expect(show.title).toBe('Sunday Sale');
    expect(liveStream.createRoom).toHaveBeenCalled();
  });

  it('throws when show not owned by seller', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.liveShow.findFirst.mockResolvedValue(null);
    await expect(service.startShow('u1', 'show-1')).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('starts scheduled show', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.liveShow.findFirst.mockResolvedValue({
      id: 'show-1',
      sellerId: 'sp1',
      status: LiveShowStatus.scheduled,
    });
    prisma.liveShow.update.mockResolvedValue({ id: 'show-1', status: LiveShowStatus.live });

    const show = await service.startShow('u1', 'show-1');
    expect(show.status).toBe(LiveShowStatus.live);
    expect(redis.publish).toHaveBeenCalled();
  });

  it('throws when starting invalid show', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.liveShow.findFirst.mockResolvedValue({
      id: 'show-1',
      status: LiveShowStatus.live,
    });
    await expect(service.startShow('u1', 'show-1')).rejects.toBeInstanceOf(BadRequestException);
  });

  it('returns live show details', async () => {
    prisma.liveShow.findUnique.mockResolvedValue({ id: 'show-1', seller: {} });
    const show = await service.getLiveShow('show-1');
    expect(show.id).toBe('show-1');
  });

  it('throws when show not found', async () => {
    prisma.liveShow.findUnique.mockResolvedValue(null);
    await expect(service.getLiveShow('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws when pinning outside live show', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.liveShow.findFirst.mockResolvedValue({
      id: 'show-1',
      sellerId: 'sp1',
      status: LiveShowStatus.scheduled,
    });
    await expect(service.pinProduct('u1', 'show-1', 'listing-1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('pins product during live show', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.liveShow.findFirst.mockResolvedValue({
      id: 'show-1',
      sellerId: 'sp1',
      status: LiveShowStatus.live,
    });
    prisma.listing.findFirst.mockResolvedValue({ id: 'listing-1' });
    prisma.liveShowProduct.aggregate.mockResolvedValue({ _max: { pinOrder: 1 } });
    prisma.liveShowProduct.upsert.mockResolvedValue({ listingId: 'listing-1', isPinned: true });

    const pinned = await service.pinProduct('u1', 'show-1', 'listing-1');
    expect(pinned.isPinned).toBe(true);
  });

  it('throws when pinning listing from another seller', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.liveShow.findFirst.mockResolvedValue({
      id: 'show-1',
      sellerId: 'sp1',
      status: LiveShowStatus.live,
    });
    prisma.listing.findFirst.mockResolvedValue(null);
    await expect(service.pinProduct('u1', 'show-1', 'listing-1')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('increments viewer count', async () => {
    prisma.liveShow.update.mockResolvedValue({ viewerCount: 42 });
    const count = await service.incrementViewerCount('show-1', 1);
    expect(count).toBe(42);
  });

  it('ends live show', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.liveShow.findFirst.mockResolvedValue({ id: 'show-1', sellerId: 'sp1' });
    prisma.liveShow.update.mockResolvedValue({ id: 'show-1', status: LiveShowStatus.ended });
    const show = await service.endShow('u1', 'show-1');
    expect(show.status).toBe(LiveShowStatus.ended);
  });

  it('returns viewer credentials', async () => {
    prisma.liveShow.findUnique.mockResolvedValue({
      id: 'show-1',
      livekitRoom: 'room-1',
      seller: {},
      pinnedProducts: [],
    });
    liveStream.getHlsPlaybackUrl.mockResolvedValue({ playbackUrl: 'https://hls.test' });
    liveStream.getViewerToken.mockResolvedValue({
      token: 'v',
      roomName: 'room-1',
      livekitUrl: 'ws://',
    });
    const creds = await service.getViewerCredentials('show-1', 'u2');
    expect(creds.hlsUrl).toBe('https://hls.test');
  });

  it('unpins product', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.liveShow.findFirst.mockResolvedValue({ id: 'show-1', sellerId: 'sp1' });
    prisma.liveShowProduct.update.mockResolvedValue({ listingId: 'l1', isPinned: false });
    const result = await service.unpinProduct('u1', 'show-1', 'l1');
    expect(result.isPinned).toBe(false);
  });
});
