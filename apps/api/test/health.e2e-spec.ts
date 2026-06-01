import { INestApplication } from '@nestjs/common';
import { WsAdapter } from '@nestjs/platform-ws';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { RedisService } from '../src/redis/redis.service';
import { LiveKitProvider } from '../src/live/livekit.provider';
import { StripeConnectService } from '../src/stripe/stripe-connect.service';

describe('Health (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        $connect: jest.fn(),
        $disconnect: jest.fn(),
        $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
        onModuleInit: jest.fn(),
        onModuleDestroy: jest.fn(),
      })
      .overrideProvider(RedisService)
      .useValue({
        getClient: jest.fn(() => ({ ping: jest.fn().mockResolvedValue('PONG') })),
        publish: jest.fn(),
        onModuleDestroy: jest.fn(),
      })
      .overrideProvider(LiveKitProvider)
      .useValue({
        createRoom: jest.fn(),
        getHostToken: jest.fn(),
        getViewerToken: jest.fn(),
        getHlsPlaybackUrl: jest.fn().mockResolvedValue({ playbackUrl: null }),
      })
      .overrideProvider(StripeConnectService)
      .useValue({
        getStripeClient: jest.fn(),
        ensureConnectAccount: jest.fn(),
        createAccountLink: jest.fn(),
        markOnboardingComplete: jest.fn(),
        createPaymentIntent: jest.fn(),
      })
      .compile();

    app = moduleFixture.createNestApplication({ rawBody: true });
    app.useWebSocketAdapter(new WsAdapter(app));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect((res) => {
        expect(res.body.status).toBe('ok');
        expect(res.body.service).toBe('plantstreet-api');
      });
  });

  it('GET /health/ready', () => {
    return request(app.getHttpServer())
      .get('/health/ready')
      .expect(200)
      .expect((res) => {
        expect(res.body.status).toBe('ready');
        expect(res.body.checks.database).toBe('ok');
        expect(res.body.checks.redis).toBe('ok');
      });
  });

  it('GET /compliance/legal/privacy', () => {
    return request(app.getHttpServer())
      .get('/compliance/legal/privacy')
      .expect(200)
      .expect((res) => {
        expect(res.body.title).toBeDefined();
      });
  });
});
