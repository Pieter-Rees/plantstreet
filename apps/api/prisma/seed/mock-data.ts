import {
  FulfillmentMethod,
  LiveShowStatus,
  OrderStatus,
  UserRole,
  type PrismaClient,
} from '@prisma/client';
import { hashDemoPassword, hashPassword, listingImageUrl, resetDemoCatalog } from './helpers';

type SellerSeed = {
  email: string;
  displayName: string;
  shopName: string;
  slug: string;
  countryCode: string;
  description: string;
  listings: Array<{
    key: string;
    title: string;
    description: string;
    priceCents: number;
    quantity: number;
    category: string;
  }>;
};

const sellerSeeds: SellerSeed[] = [
  {
    email: 'greenhaus@demo.plantstreet.eu',
    displayName: 'Eva van Dijk',
    shopName: 'GreenHaus NL',
    slug: 'greenhaus-nl',
    countryCode: 'NL',
    description: 'Rare tropicals and aroids shipped from Amsterdam with EU-wide delivery.',
    listings: [
      {
        key: 'monstera',
        title: 'Monstera deliciosa variegata',
        description: 'Healthy rooted cutting with stable variegation.',
        priceCents: 8900,
        quantity: 3,
        category: 'plants',
      },
      {
        key: 'philodendron',
        title: 'Philodendron Pink Princess',
        description: 'Compact plant with strong pink variegation.',
        priceCents: 6500,
        quantity: 5,
        category: 'plants',
      },
      {
        key: 'alocasia',
        title: 'Alocasia dragon scale',
        description: 'Statement plant for bright indirect light.',
        priceCents: 4200,
        quantity: 4,
        category: 'plants',
      },
    ],
  },
  {
    email: 'bloem@demo.plantstreet.eu',
    displayName: 'Sophie Müller',
    shopName: 'Blümchen Berlin',
    slug: 'bluemchen-berlin',
    countryCode: 'DE',
    description: 'Collectible succulents and ceramic planters from Berlin.',
    listings: [
      {
        key: 'echeveria',
        title: 'Echeveria rainbow cluster',
        description: 'Fully rooted cluster, perfect for a sunny windowsill.',
        priceCents: 2800,
        quantity: 8,
        category: 'plants',
      },
      {
        key: 'planter',
        title: 'Handmade terracotta planter set',
        description: 'Set of three planters with drainage trays.',
        priceCents: 3500,
        quantity: 6,
        category: 'planters',
      },
      {
        key: 'haworthia',
        title: 'Haworthia cooperi',
        description: 'Translucent leaves, easy beginner succulent.',
        priceCents: 1800,
        quantity: 10,
        category: 'plants',
      },
    ],
  },
  {
    email: 'moss@demo.plantstreet.eu',
    displayName: 'Luca Rossi',
    shopName: 'Moss & Stone',
    slug: 'moss-and-stone',
    countryCode: 'IT',
    description: 'Terrariums, moss art, and miniature landscapes from Milan.',
    listings: [
      {
        key: 'terrarium',
        title: 'Closed moss terrarium — medium',
        description: 'Ready-made terrarium with fittonia and pillow moss.',
        priceCents: 7200,
        quantity: 2,
        category: 'terrariums',
      },
      {
        key: 'ficus',
        title: 'Ficus microcarpa ginseng',
        description: 'Indoor bonsai starter with ceramic pot.',
        priceCents: 5400,
        quantity: 4,
        category: 'plants',
      },
      {
        key: 'kit',
        title: 'DIY terrarium starter kit',
        description: 'Glass bowl, substrate layers, moss, and tweezers.',
        priceCents: 3900,
        quantity: 7,
        category: 'kits',
      },
    ],
  },
];

export async function seedAdmin(prisma: PrismaClient) {
  const passwordHash = await hashPassword('admin123!');
  await prisma.user.upsert({
    where: { email: 'admin@plantstreet.eu' },
    create: {
      email: 'admin@plantstreet.eu',
      passwordHash,
      displayName: 'Plantstreet Admin',
      role: UserRole.admin,
    },
    update: {},
  });
}

export async function seedBuyers(prisma: PrismaClient) {
  const passwordHash = await hashDemoPassword();
  const buyers = [
    { email: 'buyer@demo.plantstreet.eu', displayName: 'Anna Buyer' },
    { email: 'fan@demo.plantstreet.eu', displayName: 'Plant Fan EU' },
  ];

  for (const buyer of buyers) {
    await prisma.user.upsert({
      where: { email: buyer.email },
      create: { ...buyer, passwordHash, role: UserRole.buyer },
      update: { displayName: buyer.displayName },
    });
  }
}

export async function seedSellersAndListings(prisma: PrismaClient) {
  const passwordHash = await hashDemoPassword();
  const sellerProfiles = [];

  for (const seller of sellerSeeds) {
    const user = await prisma.user.upsert({
      where: { email: seller.email },
      create: {
        email: seller.email,
        passwordHash,
        displayName: seller.displayName,
        role: UserRole.seller,
      },
      update: { displayName: seller.displayName, role: UserRole.seller },
    });

    const profile = await prisma.sellerProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        shopName: seller.shopName,
        slug: seller.slug,
        description: seller.description,
        countryCode: seller.countryCode,
        stripeOnboardingComplete: true,
        stripeConnectId: `acct_demo_${seller.slug}`,
      },
      update: {
        shopName: seller.shopName,
        description: seller.description,
        stripeOnboardingComplete: true,
        stripeConnectId: `acct_demo_${seller.slug}`,
      },
    });

    sellerProfiles.push({ profile, listings: seller.listings });
  }

  const sellerIds = sellerProfiles.map(({ profile }) => profile.id);
  await resetDemoCatalog(prisma, sellerIds);

  const listingRecords = [];
  for (const { profile, listings } of sellerProfiles) {
    for (const listing of listings) {
      const created = await prisma.listing.create({
        data: {
          sellerId: profile.id,
          title: listing.title,
          description: listing.description,
          priceCents: listing.priceCents,
          quantity: listing.quantity,
          quantityAvailable: listing.quantity,
          category: listing.category,
          allowsLocalPickup: true,
          shippingPriceCents: 599,
          images: {
            create: [{ url: listingImageUrl(`${profile.slug}-${listing.key}`), sortOrder: 0 }],
          },
        },
      });
      listingRecords.push({ sellerId: profile.id, listing: created });
    }
  }

  return { sellerProfiles, listingRecords };
}

export async function seedLiveShows(
  prisma: PrismaClient,
  sellerProfiles: Awaited<ReturnType<typeof seedSellersAndListings>>['sellerProfiles'],
  listingRecords: Awaited<ReturnType<typeof seedSellersAndListings>>['listingRecords'],
) {
  const greenhaus = sellerProfiles[0]?.profile;
  const greenhausListings = listingRecords.filter((entry) => entry.sellerId === greenhaus?.id);

  if (!greenhaus || greenhausListings.length === 0) {
    return;
  }

  const now = new Date();
  const inTwoHours = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const liveShow = await prisma.liveShow.create({
    data: {
      sellerId: greenhaus.id,
      title: 'Rare aroids Sunday drop',
      description: 'Live unboxing of variegated cuttings and rooted plants.',
      status: LiveShowStatus.live,
      scheduledAt: now,
      startedAt: now,
      livekitRoom: 'seed-show-greenhaus-live',
      viewerCount: 128,
      pinnedProducts: {
        create: greenhausListings.slice(0, 2).map((entry, index) => ({
          listingId: entry.listing.id,
          pinOrder: index,
          isPinned: true,
        })),
      },
    },
  });

  await prisma.liveShow.createMany({
    data: [
      {
        sellerId: sellerProfiles[1]?.profile.id ?? greenhaus.id,
        title: 'Berlin succulent restock',
        description: 'New ceramic planters and succulent bundles.',
        status: LiveShowStatus.scheduled,
        scheduledAt: inTwoHours,
        livekitRoom: 'seed-show-bluemchen-upcoming',
      },
      {
        sellerId: sellerProfiles[2]?.profile.id ?? greenhaus.id,
        title: 'Terrarium building workshop',
        description: 'Watch live builds and grab kits at show prices.',
        status: LiveShowStatus.scheduled,
        scheduledAt: tomorrow,
        livekitRoom: 'seed-show-moss-upcoming',
      },
    ],
  });

  const buyer = await prisma.user.findUnique({ where: { email: 'buyer@demo.plantstreet.eu' } });
  if (buyer) {
    await prisma.chatMessage.createMany({
      data: [
        {
          liveShowId: liveShow.id,
          userId: buyer.id,
          body: 'That variegated monstera is stunning!',
        },
        {
          liveShowId: liveShow.id,
          userId: greenhaus.userId,
          body: 'Thanks! Two left at show price.',
        },
      ],
    });
  }
}

export async function seedOrders(
  prisma: PrismaClient,
  listingRecords: Awaited<ReturnType<typeof seedSellersAndListings>>['listingRecords'],
) {
  const buyer = await prisma.user.findUnique({ where: { email: 'buyer@demo.plantstreet.eu' } });
  const firstListing = listingRecords[0];
  if (!buyer || !firstListing) {
    return;
  }

  const seller = await prisma.sellerProfile.findUnique({ where: { id: firstListing.sellerId } });
  if (!seller) {
    return;
  }

  const existing = await prisma.order.findFirst({
    where: { buyerId: buyer.id, sellerId: seller.id, status: OrderStatus.delivered },
  });
  if (existing) {
    return;
  }

  const subtotalCents = firstListing.listing.priceCents;
  const shippingCents = 599;
  const totalCents = subtotalCents + shippingCents;

  await prisma.order.create({
    data: {
      buyerId: buyer.id,
      sellerId: seller.id,
      status: OrderStatus.delivered,
      fulfillmentMethod: FulfillmentMethod.shipping,
      subtotalCents,
      shippingCents,
      platformFeeCents: Math.round(subtotalCents * 0.08),
      totalCents,
      lines: {
        create: [
          {
            listingId: firstListing.listing.id,
            title: firstListing.listing.title,
            quantity: 1,
            unitCents: subtotalCents,
            totalCents: subtotalCents,
          },
        ],
      },
      payment: {
        create: {
          amountCents: totalCents,
          status: 'succeeded',
        },
      },
      shipment: {
        create: {
          carrier: 'PostNL',
          trackingNumber: 'PS-DEMO-123456',
          shippedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          deliveredAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      },
    },
  });
}

export async function seedDemoData(prisma: PrismaClient) {
  await seedAdmin(prisma);
  await seedBuyers(prisma);
  const { sellerProfiles, listingRecords } = await seedSellersAndListings(prisma);
  await seedLiveShows(prisma, sellerProfiles, listingRecords);
  const buyer = await prisma.user.findUnique({ where: { email: 'buyer@demo.plantstreet.eu' } });
  await seedLiveAuctions(prisma, sellerProfiles, listingRecords, buyer?.id);
  await seedOrders(prisma, listingRecords);
}

async function seedLiveAuctions(
  prisma: PrismaClient,
  sellerProfiles: Awaited<ReturnType<typeof seedSellersAndListings>>['sellerProfiles'],
  listingRecords: Awaited<ReturnType<typeof seedSellersAndListings>>['listingRecords'],
  buyerId?: string,
) {
  const greenhaus = sellerProfiles[0]?.profile;
  const liveShow = await prisma.liveShow.findFirst({
    where: { sellerId: greenhaus?.id, status: LiveShowStatus.live },
  });
  const auctionListing = listingRecords.find((entry) => entry.sellerId === greenhaus?.id)?.listing;
  if (!liveShow || !auctionListing || !buyerId) {
    return;
  }

  await prisma.liveAuction.deleteMany({ where: { liveShowId: liveShow.id } });
  await prisma.liveAuction.create({
    data: {
      liveShowId: liveShow.id,
      listingId: auctionListing.id,
      startPriceCents: 5000,
      bidIncrementCents: 500,
      buyNowPriceCents: 12000,
      currentBidCents: 5500,
      highBidderId: buyerId,
      bids: {
        create: {
          userId: buyerId,
          amountCents: 5500,
        },
      },
    },
  });
}
