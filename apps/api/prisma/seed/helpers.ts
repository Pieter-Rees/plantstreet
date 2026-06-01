import * as bcrypt from 'bcrypt';
import type { PrismaClient } from '@prisma/client';

export const demoPassword = 'demo123!';

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function hashDemoPassword() {
  return hashPassword(demoPassword);
}

export function listingImageUrl(seed: string) {
  return `https://picsum.photos/seed/plantstreet-${seed}/640/640`;
}

export async function resetDemoCatalog(prisma: PrismaClient, sellerIds: string[]) {
  await prisma.chatMessage.deleteMany({ where: { liveShow: { sellerId: { in: sellerIds } } } });
  await prisma.liveShowProduct.deleteMany({ where: { liveShow: { sellerId: { in: sellerIds } } } });
  await prisma.orderLine.deleteMany({ where: { order: { sellerId: { in: sellerIds } } } });
  await prisma.order.deleteMany({ where: { sellerId: { in: sellerIds } } });
  await prisma.liveShow.deleteMany({ where: { sellerId: { in: sellerIds } } });
  await prisma.listingImage.deleteMany({ where: { listing: { sellerId: { in: sellerIds } } } });
  await prisma.listing.deleteMany({ where: { sellerId: { in: sellerIds } } });
}
