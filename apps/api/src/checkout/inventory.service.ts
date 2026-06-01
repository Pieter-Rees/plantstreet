import { BadRequestException, Injectable } from '@nestjs/common';
import { INVENTORY_LOCK_MINUTES } from '@plantstreet/shared';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async reserveInventory(params: {
    listingId: string;
    userId: string;
    quantity: number;
    liveShowId?: string;
  }) {
    await this.releaseExpiredReservations();
    await this.prisma.inventoryReservation.deleteMany({
      where: { listingId: params.listingId, userId: params.userId },
    });
    const listing = await this.prisma.listing.findUnique({ where: { id: params.listingId } });
    if (!listing || !listing.isActive) {
      throw new BadRequestException('Listing unavailable');
    }
    const reservedQty = await this.getReservedQuantity(params.listingId);
    const available = listing.quantityAvailable - reservedQty;
    if (available < params.quantity) {
      throw new BadRequestException('Insufficient inventory');
    }
    const expiresAt = new Date(Date.now() + INVENTORY_LOCK_MINUTES * 60 * 1000);
    return this.prisma.inventoryReservation.create({
      data: {
        listingId: params.listingId,
        userId: params.userId,
        quantity: params.quantity,
        liveShowId: params.liveShowId,
        expiresAt,
      },
    });
  }

  async releaseForUser(listingId: string, userId: string) {
    await this.prisma.inventoryReservation.deleteMany({
      where: { listingId, userId },
    });
  }

  async commitSale(listingId: string, quantity: number) {
    await this.prisma.listing.update({
      where: { id: listingId },
      data: { quantityAvailable: { decrement: quantity } },
    });
  }

  private async releaseExpiredReservations() {
    await this.prisma.inventoryReservation.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  }

  private async getReservedQuantity(listingId: string, excludeUserId?: string) {
    const reservations = await this.prisma.inventoryReservation.findMany({
      where: {
        listingId,
        expiresAt: { gt: new Date() },
        ...(excludeUserId ? { NOT: { userId: excludeUserId } } : {}),
      },
    });
    return reservations.reduce((sum, r) => sum + r.quantity, 0);
  }
}
