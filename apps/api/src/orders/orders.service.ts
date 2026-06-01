import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SellersService } from '../sellers/sellers.service';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private sellersService: SellersService,
  ) {}

  async listBuyerOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { buyerId: userId },
      include: { lines: true, seller: { select: { shopName: true, slug: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async listSellerOrders(userId: string) {
    const seller = await this.sellersService.getMySellerProfile(userId);
    return this.prisma.order.findMany({
      where: { sellerId: seller.id },
      include: { lines: true, buyer: { select: { displayName: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async markShipped(userId: string, orderId: string, trackingNumber: string) {
    const seller = await this.sellersService.getMySellerProfile(userId);
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, sellerId: seller.id },
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    if (order.status !== OrderStatus.paid) {
      throw new ForbiddenException('Order must be paid before shipping');
    }
    return this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: OrderStatus.shipped,
        trackingNumber,
        shippedAt: new Date(),
      },
    });
  }

  async getOrder(userId: string, orderId: string, role: UserRole) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { lines: true, seller: true, buyer: true },
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    if (role === UserRole.admin) {
      return order;
    }
    if (order.buyerId === userId || order.seller.userId === userId) {
      return order;
    }
    throw new ForbiddenException('Access denied');
  }
}
