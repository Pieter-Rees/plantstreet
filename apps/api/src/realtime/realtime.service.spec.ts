import { Test, TestingModule } from '@nestjs/testing';
import { RealtimeService } from './realtime.service';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { LiveService } from '../live/live.service';

describe('RealtimeService', () => {
  let service: RealtimeService;
  const prisma = { chatMessage: { create: jest.fn(), findMany: jest.fn() } };
  const redis = { publish: jest.fn(), getClient: jest.fn() };
  const liveService = { incrementViewerCount: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RealtimeService,
        { provide: PrismaService, useValue: prisma },
        { provide: RedisService, useValue: redis },
        { provide: LiveService, useValue: liveService },
      ],
    }).compile();
    service = module.get(RealtimeService);
  });

  it('posts chat message', async () => {
    prisma.chatMessage.create.mockResolvedValue({
      id: 'm1',
      body: 'Hello',
      user: { displayName: 'Fan' },
    });

    const message = await service.postChatMessage('u1', {
      liveShowId: '00000000-0000-4000-8000-000000000001',
      body: 'Hello',
    });

    expect(message.body).toBe('Hello');
    expect(redis.publish).toHaveBeenCalled();
  });

  it('returns chat history', async () => {
    prisma.chatMessage.findMany.mockResolvedValue([{ id: 'm1' }]);
    const history = await service.getChatHistory('show-1', 50);
    expect(history).toHaveLength(1);
  });

  it('joins and leaves show', async () => {
    liveService.incrementViewerCount.mockResolvedValue(1);
    await expect(service.joinShow('show-1', 'u1')).resolves.toEqual({ joined: true });
    await expect(service.leaveShow('show-1')).resolves.toEqual({ left: true });
    expect(liveService.incrementViewerCount).toHaveBeenCalledWith('show-1', -1);
  });

  it('subscribes to redis channel', () => {
    const onMessage = jest.fn();
    const subscriber = {
      subscribe: jest.fn(),
      on: jest.fn(),
      unsubscribe: jest.fn(),
      quit: jest.fn(),
    };
    redis.getClient.mockReturnValue({ duplicate: () => subscriber });

    const unsubscribe = service.subscribeToShow('show-1', onMessage);
    expect(subscriber.subscribe).toHaveBeenCalled();
    unsubscribe();
    expect(subscriber.quit).toHaveBeenCalled();
  });
});
