import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { OrderStatus, UserRole } from '@prisma/client';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma/prisma.service';
import { SellersService } from '../sellers/sellers.service';

describe('OrdersService', () => {
  let service: OrdersService;
  const prisma = {
    order: { findMany: jest.fn(), findFirst: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
  };
  const sellersService = { getMySellerProfile: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: PrismaService, useValue: prisma },
        { provide: SellersService, useValue: sellersService },
      ],
    }).compile();
    service = module.get(OrdersService);
  });

  it('lists buyer orders', async () => {
    prisma.order.findMany.mockResolvedValue([{ id: 'o1' }]);
    const orders = await service.listBuyerOrders('buyer-1');
    expect(orders).toHaveLength(1);
  });

  it('lists seller orders', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.order.findMany.mockResolvedValue([{ id: 'o1' }]);
    const orders = await service.listSellerOrders('seller-user');
    expect(orders).toHaveLength(1);
  });

  it('throws when shipping order not found', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.order.findFirst.mockResolvedValue(null);
    await expect(service.markShipped('seller-user', 'o1', 'TRACK')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('marks order shipped when paid', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.order.findFirst.mockResolvedValue({ id: 'o1', status: OrderStatus.paid });
    prisma.order.update.mockResolvedValue({ id: 'o1', status: OrderStatus.shipped });

    const order = await service.markShipped('seller-user', 'o1', 'TRACK123');
    expect(order.status).toBe(OrderStatus.shipped);
  });

  it('throws when shipping unpaid order', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.order.findFirst.mockResolvedValue({ id: 'o1', status: OrderStatus.pending_payment });
    await expect(service.markShipped('seller-user', 'o1', 'TRACK')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('allows buyer to read own order', async () => {
    prisma.order.findUnique.mockResolvedValue({
      id: 'o1',
      buyerId: 'buyer-1',
      seller: { userId: 'seller-1' },
    });
    const order = await service.getOrder('buyer-1', 'o1', UserRole.buyer);
    expect(order.id).toBe('o1');
  });

  it('allows admin to read any order', async () => {
    prisma.order.findUnique.mockResolvedValue({
      id: 'o1',
      buyerId: 'b1',
      seller: { userId: 's1' },
    });
    const order = await service.getOrder('admin', 'o1', UserRole.admin);
    expect(order.id).toBe('o1');
  });

  it('denies access for unrelated user', async () => {
    prisma.order.findUnique.mockResolvedValue({
      id: 'o1',
      buyerId: 'b1',
      seller: { userId: 's1' },
    });
    await expect(service.getOrder('other', 'o1', UserRole.buyer)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('throws when order missing', async () => {
    prisma.order.findUnique.mockResolvedValue(null);
    await expect(service.getOrder('u1', 'missing', UserRole.buyer)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
