import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ScheduleLiveShowInput } from '@plantstreet/shared';
import { LiveShowStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { SellersService } from '../sellers/sellers.service';
import { LiveStreamProvider } from './live-stream.provider';

@Injectable()
export class LiveService {
  constructor(
    private prisma: PrismaService,
    private sellersService: SellersService,
    @Inject('LiveStreamProvider') private liveStream: LiveStreamProvider,
    private redis: RedisService,
  ) {}

  async scheduleShow(userId: string, input: ScheduleLiveShowInput) {
    const seller = await this.sellersService.getMySellerProfile(userId);
    if (!seller.stripeOnboardingComplete) {
      throw new BadRequestException('Complete Stripe Connect onboarding before going live');
    }
    const roomName = `show-${uuidv4()}`;
    await this.liveStream.createRoom(roomName);
    return this.prisma.liveShow.create({
      data: {
        sellerId: seller.id,
        title: input.title,
        description: input.description,
        scheduledAt: new Date(input.scheduledAt),
        livekitRoom: roomName,
      },
    });
  }

  async startShow(userId: string, showId: string) {
    const show = await this.getShowForSeller(userId, showId);
    if (show.status !== LiveShowStatus.scheduled) {
      throw new BadRequestException('Show cannot be started');
    }
    const updated = await this.prisma.liveShow.update({
      where: { id: showId },
      data: { status: LiveShowStatus.live, startedAt: new Date() },
    });
    await this.publishShowEvent(showId, 'show_started', updated);
    return updated;
  }

  async endShow(userId: string, showId: string) {
    const show = await this.getShowForSeller(userId, showId);
    const updated = await this.prisma.liveShow.update({
      where: { id: show.id },
      data: { status: LiveShowStatus.ended, endedAt: new Date() },
    });
    await this.publishShowEvent(showId, 'show_ended', updated);
    return updated;
  }

  async getHostCredentials(userId: string, showId: string) {
    const show = await this.getShowForSeller(userId, showId);
    return this.liveStream.getHostToken(show.livekitRoom, userId);
  }

  async getViewerCredentials(showId: string, userId: string) {
    const show = await this.getLiveShow(showId);
    const playback = await this.liveStream.getHlsPlaybackUrl(show.livekitRoom);
    const token = await this.liveStream.getViewerToken(show.livekitRoom, userId);
    return { ...token, hlsUrl: playback.playbackUrl };
  }

  async getLiveShow(showId: string) {
    const show = await this.prisma.liveShow.findUnique({
      where: { id: showId },
      include: {
        seller: true,
        pinnedProducts: {
          where: { isPinned: true },
          include: { listing: { include: { images: true } } },
          orderBy: { pinOrder: 'asc' },
        },
      },
    });
    if (!show) {
      throw new NotFoundException('Live show not found');
    }
    return show;
  }

  async listLiveAndUpcoming() {
    return this.prisma.liveShow.findMany({
      where: { status: { in: [LiveShowStatus.live, LiveShowStatus.scheduled] } },
      include: { seller: { select: { shopName: true, slug: true } } },
      orderBy: [{ status: 'asc' }, { scheduledAt: 'asc' }],
      take: 50,
    });
  }

  async listSellerShows(userId: string) {
    const seller = await this.sellersService.getMySellerProfile(userId);
    return this.prisma.liveShow.findMany({
      where: { sellerId: seller.id },
      orderBy: { scheduledAt: 'desc' },
    });
  }

  async pinProduct(userId: string, showId: string, listingId: string) {
    const show = await this.getShowForSeller(userId, showId);
    if (show.status !== LiveShowStatus.live) {
      throw new BadRequestException('Can only pin during live show');
    }
    const listing = await this.prisma.listing.findFirst({
      where: { id: listingId, sellerId: show.sellerId },
    });
    if (!listing) {
      throw new ForbiddenException('Listing not found for this seller');
    }
    const maxPin = await this.prisma.liveShowProduct.aggregate({
      where: { liveShowId: showId },
      _max: { pinOrder: true },
    });
    const pinned = await this.prisma.liveShowProduct.upsert({
      where: { liveShowId_listingId: { liveShowId: showId, listingId } },
      create: {
        liveShowId: showId,
        listingId,
        pinOrder: (maxPin._max.pinOrder ?? 0) + 1,
        isPinned: true,
      },
      update: { isPinned: true, pinnedAt: new Date() },
      include: { listing: { include: { images: true } } },
    });
    await this.publishShowEvent(showId, 'product_pinned', pinned);
    return pinned;
  }

  async unpinProduct(userId: string, showId: string, listingId: string) {
    await this.getShowForSeller(userId, showId);
    const updated = await this.prisma.liveShowProduct.update({
      where: { liveShowId_listingId: { liveShowId: showId, listingId } },
      data: { isPinned: false },
    });
    await this.publishShowEvent(showId, 'product_unpinned', { listingId });
    return updated;
  }

  async incrementViewerCount(showId: string, delta: number) {
    const show = await this.prisma.liveShow.update({
      where: { id: showId },
      data: { viewerCount: { increment: delta } },
    });
    await this.publishShowEvent(showId, 'viewer_count', { count: show.viewerCount });
    return show.viewerCount;
  }

  private async getShowForSeller(userId: string, showId: string) {
    const seller = await this.sellersService.getMySellerProfile(userId);
    const show = await this.prisma.liveShow.findFirst({
      where: { id: showId, sellerId: seller.id },
    });
    if (!show) {
      throw new ForbiddenException('Show not found');
    }
    return show;
  }

  private async publishShowEvent(showId: string, type: string, payload: unknown) {
    await this.redis.publish(
      `live:${showId}`,
      JSON.stringify({ type, payload, at: new Date().toISOString() }),
    );
  }
}
