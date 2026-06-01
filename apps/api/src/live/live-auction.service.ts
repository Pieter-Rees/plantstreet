import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PlaceLiveBidInput, StartLiveAuctionInput } from '@plantstreet/shared';
import { LiveAuctionStatus, LiveShowStatus } from '@prisma/client';
import { CheckoutService } from '../checkout/checkout.service';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { SellersService } from '../sellers/sellers.service';

@Injectable()
export class LiveAuctionService {
  constructor(
    private prisma: PrismaService,
    private sellersService: SellersService,
    private checkoutService: CheckoutService,
    private redis: RedisService,
  ) {}

  async getActiveAuction(liveShowId: string) {
    return this.prisma.liveAuction.findFirst({
      where: { liveShowId, status: LiveAuctionStatus.open },
      include: {
        listing: { include: { images: true } },
        highBidder: { select: { id: true, displayName: true } },
        bids: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: { user: { select: { id: true, displayName: true } } },
        },
      },
    });
  }

  async startAuction(userId: string, liveShowId: string, input: StartLiveAuctionInput) {
    const show = await this.getLiveShowForSeller(userId, liveShowId);
    if (show.status !== LiveShowStatus.live) {
      throw new BadRequestException('Auctions can only run during a live show');
    }

    const existing = await this.prisma.liveAuction.findFirst({
      where: { liveShowId, status: LiveAuctionStatus.open },
    });
    if (existing) {
      throw new BadRequestException('Close the current auction before starting a new one');
    }

    const listing = await this.prisma.listing.findFirst({
      where: { id: input.listingId, sellerId: show.sellerId, isActive: true },
    });
    if (!listing) {
      throw new ForbiddenException('Listing not found for this seller');
    }

    if (input.buyNowPriceCents && input.buyNowPriceCents < input.startPriceCents) {
      throw new BadRequestException('Buy-now price must be at least the start price');
    }

    const auction = await this.prisma.liveAuction.create({
      data: {
        liveShowId,
        listingId: input.listingId,
        startPriceCents: input.startPriceCents,
        bidIncrementCents: input.bidIncrementCents,
        buyNowPriceCents: input.buyNowPriceCents,
      },
      include: {
        listing: { include: { images: true } },
      },
    });

    await this.publishAuctionEvent(liveShowId, 'auction_started', auction);
    return auction;
  }

  async placeBid(userId: string, liveShowId: string, input: PlaceLiveBidInput) {
    const show = await this.prisma.liveShow.findUnique({ where: { id: liveShowId } });
    if (!show || show.status !== LiveShowStatus.live) {
      throw new BadRequestException('Show is not live');
    }

    const auction = await this.getOpenAuction(liveShowId);
    const minimumBid = this.getMinimumBid(auction);

    if (input.amountCents < minimumBid) {
      throw new BadRequestException(`Bid must be at least €${(minimumBid / 100).toFixed(2)}`);
    }

    if (auction.buyNowPriceCents && input.amountCents >= auction.buyNowPriceCents) {
      return this.completeAuctionPurchase(userId, auction.id, auction.buyNowPriceCents, 'buy_now');
    }

    const bid = await this.prisma.$transaction(async (tx) => {
      const updatedAuction = await tx.liveAuction.update({
        where: { id: auction.id },
        data: {
          currentBidCents: input.amountCents,
          highBidderId: userId,
        },
        include: {
          listing: { include: { images: true } },
          highBidder: { select: { id: true, displayName: true } },
        },
      });

      const createdBid = await tx.liveBid.create({
        data: {
          auctionId: auction.id,
          userId,
          amountCents: input.amountCents,
        },
        include: { user: { select: { id: true, displayName: true } } },
      });

      await this.publishAuctionEvent(liveShowId, 'bid_placed', {
        auction: updatedAuction,
        bid: createdBid,
      });

      return { auction: updatedAuction, bid: createdBid };
    });

    return bid;
  }

  async buyNow(userId: string, liveShowId: string) {
    const auction = await this.getOpenAuction(liveShowId);
    if (!auction.buyNowPriceCents) {
      throw new BadRequestException('Buy-now is not available for this lot');
    }

    return this.completeAuctionPurchase(userId, auction.id, auction.buyNowPriceCents, 'buy_now');
  }

  async closeAuction(userId: string, liveShowId: string) {
    await this.getLiveShowForSeller(userId, liveShowId);
    const auction = await this.getOpenAuction(liveShowId);

    if (!auction.currentBidCents || !auction.highBidderId) {
      const closed = await this.prisma.liveAuction.update({
        where: { id: auction.id },
        data: { status: LiveAuctionStatus.closed, endedAt: new Date() },
      });
      await this.publishAuctionEvent(liveShowId, 'auction_closed', closed);
      return { auction: closed, checkout: null };
    }

    return this.completeAuctionPurchase(
      auction.highBidderId,
      auction.id,
      auction.currentBidCents,
      'auction_won',
    );
  }

  private async completeAuctionPurchase(
    userId: string,
    auctionId: string,
    priceCents: number,
    reason: 'buy_now' | 'auction_won',
  ) {
    const auction = await this.prisma.liveAuction.findUnique({
      where: { id: auctionId },
      include: { listing: true },
    });
    if (!auction || auction.status !== LiveAuctionStatus.open) {
      throw new BadRequestException('Auction is not open');
    }

    const sold = await this.prisma.liveAuction.update({
      where: { id: auctionId },
      data: {
        status: LiveAuctionStatus.sold,
        currentBidCents: priceCents,
        highBidderId: userId,
        endedAt: new Date(),
      },
      include: {
        listing: { include: { images: true } },
        highBidder: { select: { id: true, displayName: true } },
      },
    });

    const checkout = await this.checkoutService.createCheckout(
      userId,
      {
        listingId: auction.listingId,
        quantity: 1,
        liveShowId: auction.liveShowId,
        shippingMethod: 'local_pickup',
      },
      { unitPriceCents: priceCents },
    );

    await this.publishAuctionEvent(
      auction.liveShowId,
      reason === 'buy_now' ? 'auction_buy_now' : 'auction_sold',
      {
        auction: sold,
        checkout,
      },
    );

    return { auction: sold, checkout };
  }

  private getMinimumBid(auction: {
    startPriceCents: number;
    currentBidCents: number | null;
    bidIncrementCents: number;
  }) {
    if (auction.currentBidCents == null) {
      return auction.startPriceCents;
    }
    return auction.currentBidCents + auction.bidIncrementCents;
  }

  private async getOpenAuction(liveShowId: string) {
    const auction = await this.prisma.liveAuction.findFirst({
      where: { liveShowId, status: LiveAuctionStatus.open },
      include: { listing: true },
    });
    if (!auction) {
      throw new NotFoundException('No active auction for this show');
    }
    return auction;
  }

  private async getLiveShowForSeller(userId: string, liveShowId: string) {
    const seller = await this.sellersService.getMySellerProfile(userId);
    const show = await this.prisma.liveShow.findFirst({
      where: { id: liveShowId, sellerId: seller.id },
    });
    if (!show) {
      throw new ForbiddenException('Show not found');
    }
    return show;
  }

  private async publishAuctionEvent(liveShowId: string, type: string, payload: unknown) {
    await this.redis.publish(
      `live:${liveShowId}`,
      JSON.stringify({ type, payload, at: new Date().toISOString() }),
    );
  }
}
