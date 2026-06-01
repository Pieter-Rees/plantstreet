import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { RedisService } from './redis/redis.service';

@Controller()
export class HealthController {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  /** Liveness — process is up (load balancers, Docker HEALTHCHECK). */
  @Get('health')
  health() {
    return { status: 'ok', service: 'plantstreet-api' };
  }

  /** Readiness — dependencies reachable before routing traffic. */
  @Get('health/ready')
  async ready() {
    const checks: Record<string, 'ok' | 'error'> = {};

    try {
      await this.prisma.$queryRaw`SELECT 1`;
      checks.database = 'ok';
    } catch {
      checks.database = 'error';
    }

    try {
      const pong = await this.redis.getClient().ping();
      checks.redis = pong === 'PONG' ? 'ok' : 'error';
    } catch {
      checks.redis = 'error';
    }

    const healthy = Object.values(checks).every((value) => value === 'ok');
    const body = {
      status: healthy ? 'ready' : 'degraded',
      service: 'plantstreet-api',
      checks,
    };

    if (!healthy) {
      throw new ServiceUnavailableException(body);
    }

    return body;
  }
}
