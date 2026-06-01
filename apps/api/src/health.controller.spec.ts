import { ServiceUnavailableException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { PrismaService } from './prisma/prisma.service';
import { RedisService } from './redis/redis.service';

describe('HealthController', () => {
  let controller: HealthController;
  const prisma = { $queryRaw: jest.fn() };
  const redisClient = { ping: jest.fn() };
  const redis = { getClient: jest.fn(() => redisClient) };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: PrismaService, useValue: prisma },
        { provide: RedisService, useValue: redis },
      ],
    }).compile();
    controller = module.get(HealthController);
  });

  it('returns liveness payload', () => {
    expect(controller.health()).toEqual({
      status: 'ok',
      service: 'plantstreet-api',
    });
  });

  it('returns ready when database and redis respond', async () => {
    prisma.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);
    redisClient.ping.mockResolvedValue('PONG');

    const result = await controller.ready();

    expect(result.status).toBe('ready');
    expect(result.checks).toEqual({ database: 'ok', redis: 'ok' });
  });

  it('throws when a dependency fails', async () => {
    prisma.$queryRaw.mockRejectedValue(new Error('db down'));
    redisClient.ping.mockResolvedValue('PONG');

    await expect(controller.ready()).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
