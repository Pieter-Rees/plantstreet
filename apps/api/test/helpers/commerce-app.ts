import { INestApplication, ValidationPipe } from '@nestjs/common';
import { WsAdapter } from '@nestjs/platform-ws';
import { Test, TestingModule } from '@nestjs/testing';
import { LiveKitProvider } from '../../src/live/livekit.provider';
import { PrismaService } from '../../src/prisma/prisma.service';

const e2eJwtSecret = 'e2e-test-jwt-secret-min-32-chars';

export async function createCommerceTestApp() {
  process.env.STRIPE_DEV_BYPASS = 'true';
  process.env.JWT_SECRET = e2eJwtSecret;

  const { AppModule } = await import('../../src/app.module');

  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider(LiveKitProvider)
    .useValue({
      createRoom: jest.fn(),
      getHostToken: jest.fn().mockResolvedValue({ token: 'host-token', livekitUrl: 'ws://test' }),
      getViewerToken: jest.fn().mockResolvedValue({ token: 'viewer-token' }),
      getHlsPlaybackUrl: jest.fn().mockResolvedValue({ playbackUrl: null }),
    })
    .compile();

  const app = moduleFixture.createNestApplication({ rawBody: true });
  app.useWebSocketAdapter(new WsAdapter(app));
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.init();

  return {
    app,
    prisma: app.get(PrismaService),
  };
}

export async function closeCommerceTestApp(app: INestApplication) {
  await app.close();
}

export function authHeader(token: string) {
  return { Authorization: `Bearer ${token}` };
}
