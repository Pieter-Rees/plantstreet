import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { authHeader, closeCommerceTestApp, createCommerceTestApp } from './helpers/commerce-app';

describe('Commerce (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const testRunId = Date.now().toString(36);

  beforeAll(async () => {
    const setup = await createCommerceTestApp();
    app = setup.app;
    prisma = setup.prisma;
  });

  afterAll(async () => {
    await cleanupTestData();
    await closeCommerceTestApp(app);
  });

  async function cleanupTestData() {
    const users = await prisma.user.findMany({
      where: { email: { contains: `@e2e-${testRunId}.plantstreet.eu` } },
      select: { id: true },
    });
    const userIds = users.map((user) => user.id);
    if (!userIds.length) {
      return;
    }

    const sellerProfiles = await prisma.sellerProfile.findMany({
      where: { userId: { in: userIds } },
      select: { id: true },
    });
    const sellerIds = sellerProfiles.map((profile) => profile.id);

    await prisma.order.deleteMany({
      where: {
        OR: [
          { buyerId: { in: userIds } },
          ...(sellerIds.length ? [{ sellerId: { in: sellerIds } }] : []),
        ],
      },
    });
    await prisma.sellerProfile.deleteMany({ where: { userId: { in: userIds } } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  }

  function expectSuccess(status: number) {
    expect([200, 201]).toContain(status);
  }

  async function registerUser(email: string, displayName: string) {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'password123', displayName })
      .expect(201);

    return response.body as {
      accessToken: string;
      user: { id: string; email: string; displayName: string; role: string };
    };
  }

  async function createSellerWithListing(emailPrefix: string) {
    const sellerAuth = await registerUser(
      `${emailPrefix}@e2e-${testRunId}.plantstreet.eu`,
      `${emailPrefix} Seller`,
    );

    const sellerProfile = await prisma.sellerProfile.create({
      data: {
        userId: sellerAuth.user.id,
        shopName: `${emailPrefix} Shop`,
        slug: `${emailPrefix}-${testRunId}`,
        countryCode: 'NL',
        description: 'E2E seller profile',
        stripeConnectId: `acct_e2e_${testRunId}_${emailPrefix}`,
        stripeOnboardingComplete: true,
      },
    });

    await prisma.user.update({
      where: { id: sellerAuth.user.id },
      data: { role: 'seller' },
    });

    const listing = await prisma.listing.create({
      data: {
        sellerId: sellerProfile.id,
        title: `${emailPrefix} listing`,
        description: 'E2E listing',
        priceCents: 2500,
        quantity: 5,
        quantityAvailable: 5,
        category: 'plants',
        allowsLocalPickup: true,
        shippingPriceCents: 0,
      },
    });

    return { sellerAuth, sellerProfile, listing };
  }

  it('registers a buyer and purchases a shop listing', async () => {
    const { listing } = await createSellerWithListing(`shop-${testRunId}`);
    const buyer = await registerUser(
      `buyer-shop-${testRunId}@e2e-${testRunId}.plantstreet.eu`,
      'Shop Buyer',
    );

    const checkout = await request(app.getHttpServer())
      .post('/checkout')
      .set(authHeader(buyer.accessToken))
      .send({
        listingId: listing.id,
        quantity: 1,
        shippingMethod: 'local_pickup',
      });

    expectSuccess(checkout.status);

    expect(checkout.body.orderId).toBeDefined();
    expect(checkout.body.devMode).toBe(true);

    await request(app.getHttpServer())
      .post('/checkout/dev-confirm')
      .set(authHeader(buyer.accessToken))
      .send({ orderId: checkout.body.orderId })
      .expect((response) => expectSuccess(response.status));

    const orders = await request(app.getHttpServer())
      .get('/orders/buyer')
      .set(authHeader(buyer.accessToken))
      .expect(200);

    expect(
      orders.body.some(
        (order: { id: string; status: string }) =>
          order.id === checkout.body.orderId && order.status === 'paid',
      ),
    ).toBe(true);
  });

  it('runs a live auction with bids and awards the winner', async () => {
    const { sellerAuth, sellerProfile, listing } = await createSellerWithListing(
      `live-${testRunId}`,
    );
    const bidderA = await registerUser(
      `bidder-a-${testRunId}@e2e-${testRunId}.plantstreet.eu`,
      'Bidder A',
    );
    const bidderB = await registerUser(
      `bidder-b-${testRunId}@e2e-${testRunId}.plantstreet.eu`,
      'Bidder B',
    );

    const liveShow = await prisma.liveShow.create({
      data: {
        sellerId: sellerProfile.id,
        title: 'E2E live auction',
        status: 'live',
        scheduledAt: new Date(),
        startedAt: new Date(),
        livekitRoom: `e2e-live-${testRunId}`,
      },
    });

    await request(app.getHttpServer())
      .post(`/live/seller/shows/${liveShow.id}/auction/start`)
      .set(authHeader(sellerAuth.accessToken))
      .send({
        listingId: listing.id,
        startPriceCents: 2000,
        bidIncrementCents: 500,
        buyNowPriceCents: 9000,
      })
      .expect((response) => expectSuccess(response.status));

    await request(app.getHttpServer())
      .post(`/live/shows/${liveShow.id}/bids`)
      .set(authHeader(bidderA.accessToken))
      .send({ amountCents: 2000 })
      .expect((response) => expectSuccess(response.status));

    await request(app.getHttpServer())
      .post(`/live/shows/${liveShow.id}/bids`)
      .set(authHeader(bidderB.accessToken))
      .send({ amountCents: 2500 })
      .expect((response) => expectSuccess(response.status));

    const closeResponse = await request(app.getHttpServer())
      .post(`/live/seller/shows/${liveShow.id}/auction/close`)
      .set(authHeader(sellerAuth.accessToken));

    expectSuccess(closeResponse.status);

    expect(closeResponse.body.checkout.orderId).toBeDefined();

    await request(app.getHttpServer())
      .post('/checkout/dev-confirm')
      .set(authHeader(bidderB.accessToken))
      .send({ orderId: closeResponse.body.checkout.orderId })
      .expect((response) => expectSuccess(response.status));

    const auction = await prisma.liveAuction.findFirst({
      where: { liveShowId: liveShow.id },
    });
    expect(auction?.status).toBe('sold');
    expect(auction?.highBidderId).toBe(bidderB.user.id);
    expect(auction?.currentBidCents).toBe(2500);
  });

  it('supports buy-now during a live show', async () => {
    const { sellerAuth, sellerProfile, listing } = await createSellerWithListing(
      `buynow-${testRunId}`,
    );
    const buyer = await registerUser(
      `buyer-live-${testRunId}@e2e-${testRunId}.plantstreet.eu`,
      'Live Buyer',
    );

    const liveShow = await prisma.liveShow.create({
      data: {
        sellerId: sellerProfile.id,
        title: 'E2E buy now show',
        status: 'live',
        scheduledAt: new Date(),
        startedAt: new Date(),
        livekitRoom: `e2e-buynow-${testRunId}`,
      },
    });

    await request(app.getHttpServer())
      .post(`/live/seller/shows/${liveShow.id}/auction/start`)
      .set(authHeader(sellerAuth.accessToken))
      .send({
        listingId: listing.id,
        startPriceCents: 3000,
        bidIncrementCents: 500,
        buyNowPriceCents: 4500,
      })
      .expect((response) => expectSuccess(response.status));

    const buyNowResponse = await request(app.getHttpServer())
      .post(`/live/shows/${liveShow.id}/buy-now`)
      .set(authHeader(buyer.accessToken));

    expectSuccess(buyNowResponse.status);

    expect(buyNowResponse.body.checkout.totalCents).toBe(4500);

    await request(app.getHttpServer())
      .post('/checkout/dev-confirm')
      .set(authHeader(buyer.accessToken))
      .send({ orderId: buyNowResponse.body.checkout.orderId })
      .expect((response) => expectSuccess(response.status));

    const updatedListing = await prisma.listing.findUnique({ where: { id: listing.id } });
    expect(updatedListing?.quantityAvailable).toBe(4);
  });
});
