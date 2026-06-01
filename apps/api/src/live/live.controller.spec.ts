import { Test, TestingModule } from '@nestjs/testing';
import { UserRole } from '@prisma/client';
import { LiveAuctionService } from './live-auction.service';
import { LiveController } from './live.controller';
import { LiveService } from './live.service';

describe('LiveController', () => {
  let controller: LiveController;
  const liveService = {
    listLiveAndUpcoming: jest.fn(),
    getLiveShow: jest.fn(),
    getViewerCredentials: jest.fn(),
    listSellerShows: jest.fn(),
    scheduleShow: jest.fn(),
    startShow: jest.fn(),
    endShow: jest.fn(),
    getHostCredentials: jest.fn(),
    pinProduct: jest.fn(),
    unpinProduct: jest.fn(),
  };
  const liveAuctionService = {
    getActiveAuction: jest.fn(),
    placeBid: jest.fn(),
    buyNow: jest.fn(),
    startAuction: jest.fn(),
    closeAuction: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LiveController],
      providers: [
        { provide: LiveService, useValue: liveService },
        { provide: LiveAuctionService, useValue: liveAuctionService },
      ],
    }).compile();
    controller = module.get(LiveController);
  });

  it('delegates live endpoints', async () => {
    const seller = { id: 'u1', role: UserRole.seller } as never;
    const buyer = { id: 'u2', role: UserRole.buyer } as never;
    liveService.listLiveAndUpcoming.mockResolvedValue([]);
    liveService.getLiveShow.mockResolvedValue({ id: 'show-1' });
    liveService.getViewerCredentials.mockResolvedValue({ token: 't' });
    liveService.listSellerShows.mockResolvedValue([]);
    liveService.scheduleShow.mockResolvedValue({ id: 'show-1' });
    liveService.startShow.mockResolvedValue({ id: 'show-1', status: 'live' });
    liveService.endShow.mockResolvedValue({ id: 'show-1', status: 'ended' });
    liveService.getHostCredentials.mockResolvedValue({ token: 'host' });
    liveService.pinProduct.mockResolvedValue({ listingId: 'l1' });
    liveService.unpinProduct.mockResolvedValue({ listingId: 'l1' });
    liveAuctionService.getActiveAuction.mockResolvedValue(null);
    liveAuctionService.placeBid.mockResolvedValue({ auction: { id: 'a1' } });
    liveAuctionService.buyNow.mockResolvedValue({ checkout: { orderId: 'o1' } });
    liveAuctionService.startAuction.mockResolvedValue({ id: 'a1' });
    liveAuctionService.closeAuction.mockResolvedValue({ auction: { id: 'a1' } });

    await controller.listPublic();
    await controller.getShow('show-1');
    await controller.getAuction('show-1');
    await controller.getViewerToken('show-1', buyer);
    await controller.listSellerShows(seller);
    await controller.schedule(seller, {
      title: 'Sale',
      scheduledAt: new Date().toISOString(),
    });
    await controller.start(seller, 'show-1');
    await controller.end(seller, 'show-1');
    await controller.hostToken(seller, 'show-1');
    await controller.pin(seller, 'show-1', { listingId: 'l1' });
    await controller.unpin(seller, 'show-1', { listingId: 'l1' });
    await controller.placeBid('show-1', buyer, { amountCents: 2500 });
    await controller.buyNow('show-1', buyer);
    await controller.startAuction(seller, 'show-1', {
      listingId: '00000000-0000-4000-8000-000000000001',
      startPriceCents: 2000,
      bidIncrementCents: 500,
    });
    await controller.closeAuction(seller, 'show-1');

    expect(liveAuctionService.closeAuction).toHaveBeenCalled();
  });
});
