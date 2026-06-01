import { Injectable } from '@nestjs/common';
import { chatMessageSchema } from '@plantstreet/shared';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { LiveService } from '../live/live.service';

@Injectable()
export class RealtimeService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private liveService: LiveService,
  ) {}

  async postChatMessage(userId: string, body: unknown) {
    const input = chatMessageSchema.parse(body);
    const message = await this.prisma.chatMessage.create({
      data: {
        liveShowId: input.liveShowId,
        userId,
        body: input.body,
      },
      include: { user: { select: { id: true, displayName: true } } },
    });
    await this.redis.publish(
      `live:${input.liveShowId}`,
      JSON.stringify({ type: 'chat_message', payload: message }),
    );
    return message;
  }

  async getChatHistory(liveShowId: string, limit = 100) {
    return this.prisma.chatMessage.findMany({
      where: { liveShowId },
      include: { user: { select: { id: true, displayName: true } } },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async joinShow(showId: string, _userId: string) {
    await this.liveService.incrementViewerCount(showId, 1);
    return { joined: true };
  }

  async leaveShow(showId: string) {
    await this.liveService.incrementViewerCount(showId, -1);
    return { left: true };
  }

  subscribeToShow(showId: string, onMessage: (data: string) => void) {
    const subscriber = this.redis.getClient().duplicate();
    void subscriber.subscribe(`live:${showId}`);
    subscriber.on('message', (_channel, message) => onMessage(message));
    return () => {
      void subscriber.unsubscribe(`live:${showId}`);
      void subscriber.quit();
    };
  }
}
