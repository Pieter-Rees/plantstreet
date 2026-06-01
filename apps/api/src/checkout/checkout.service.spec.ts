import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { OrderStatus } from '@prisma/client';
import { CheckoutService } from './checkout.service';
import { PrismaService } from '../prisma/prisma.service';
import { StripeConnectService } from '../stripe/stripe-connect.service';
import { InventoryService } from './inventory.service';

describe('CheckoutService', () => {
  let service: CheckoutService;
  const prisma = {
    listing: { findUnique: jest.fn() },
    address: { findFirst: jest.fn() },
    order: { create: jest.fn(), update: jest.fn(), findUnique: jest.fn(), findFirst: jest.fn() },
    payment: { create: jest.fn() },
    $transaction: jest.fn(),
  };
  const stripeConnect = {
    createPaymentIntent: jest.fn(),
    isDevPaymentEnabled: jest.fn(),
  };
  const inventoryService = { reserveInventory: jest.fn(), releaseForUser: jest.fn() };

  const listing = {
    id: 'listing-1',
    isActive: true,
    title: 'Monstera',
    priceCents: 1000,
    shippingPriceCents: 500,
    sellerId: 'sp1',
    seller: {
      vacationMode: false,
      stripeConnectId: 'acct_1',
      stripeOnboardingComplete: true,
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CheckoutService,
        { provide: PrismaService, useValue: prisma },
        { provide: StripeConnectService, useValue: stripeConnect },
        { provide: InventoryService, useValue: inventoryService },
      ],
    }).compile();
    service = module.get(CheckoutService);
  });

  it('creates checkout for local pickup', async () => {
    prisma.listing.findUnique.mockResolvedValue(listing);
    inventoryService.reserveInventory.mockResolvedValue({ id: 'res-1' });
    prisma.order.create.mockResolvedValue({ id: 'order-1', totalCents: 2000, lines: [] });
    stripeConnect.createPaymentIntent.mockResolvedValue({
      id: 'pi_1',
      client_secret: 'secret',
    });
    prisma.order.update.mockResolvedValue({});

    const result = await service.createCheckout('buyer-1', {
      listingId: 'listing-1',
      quantity: 2,
      shippingMethod: 'local_pickup',
    });

    expect(result.clientSecret).toBe('secret');
    expect(result.totalCents).toBe(2000);
  });

  it('throws when listing missing', async () => {
    prisma.listing.findUnique.mockResolvedValue(null);
    await expect(
      service.createCheckout('buyer-1', {
        listingId: 'missing',
        quantity: 1,
        shippingMethod: 'local_pickup',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws when seller on vacation', async () => {
    prisma.listing.findUnique.mockResolvedValue({
      ...listing,
      seller: { ...listing.seller, vacationMode: true },
    });
    await expect(
      service.createCheckout('buyer-1', {
        listingId: 'listing-1',
        quantity: 1,
        shippingMethod: 'local_pickup',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('requires address for shipping', async () => {
    prisma.listing.findUnique.mockResolvedValue(listing);
    inventoryService.reserveInventory.mockResolvedValue({ id: 'res-1' });
    await expect(
      service.createCheckout('buyer-1', {
        listingId: 'listing-1',
        quantity: 1,
        shippingMethod: 'shipping',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('ignores webhook without order id', async () => {
    await service.handlePaymentSucceeded({ metadata: {} } as never);
    expect(prisma.order.findUnique).not.toHaveBeenCalled();
  });

  it('handles payment succeeded', async () => {
    prisma.order.findUnique.mockResolvedValue({
      id: 'order-1',
      status: OrderStatus.pending_payment,
      buyerId: 'buyer-1',
      totalCents: 2000,
      lines: [{ listingId: 'listing-1', quantity: 1 }],
    });
    prisma.$transaction.mockImplementation(async (fn) =>
      fn({
        order: { update: jest.fn() },
        payment: { create: jest.fn() },
        listing: { update: jest.fn() },
      }),
    );

    await service.handlePaymentSucceeded({
      metadata: { orderId: 'order-1' },
      latest_charge: 'ch_1',
    } as never);

    expect(inventoryService.releaseForUser).toHaveBeenCalledWith('listing-1', 'buyer-1');
  });

  it('throws when seller cannot accept payments', async () => {
    prisma.listing.findUnique.mockResolvedValue({
      ...listing,
      seller: { ...listing.seller, stripeOnboardingComplete: false },
    });
    await expect(
      service.createCheckout('buyer-1', {
        listingId: 'listing-1',
        quantity: 1,
        shippingMethod: 'local_pickup',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('throws when address missing for shipping checkout', async () => {
    prisma.listing.findUnique.mockResolvedValue(listing);
    inventoryService.reserveInventory.mockResolvedValue({ id: 'res-1' });
    prisma.address.findFirst.mockResolvedValue(null);
    await expect(
      service.createCheckout('buyer-1', {
        listingId: 'listing-1',
        quantity: 1,
        shippingMethod: 'shipping',
        addressId: '00000000-0000-4000-8000-000000000002',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('creates checkout with shipping address', async () => {
    prisma.listing.findUnique.mockResolvedValue(listing);
    inventoryService.reserveInventory.mockResolvedValue({ id: 'res-1' });
    prisma.address.findFirst.mockResolvedValue({ id: 'addr-1', line1: 'Main' });
    prisma.order.create.mockResolvedValue({ id: 'order-1', totalCents: 2500, lines: [] });
    stripeConnect.createPaymentIntent.mockResolvedValue({ id: 'pi_1', client_secret: 'sec' });
    prisma.order.update.mockResolvedValue({});

    const result = await service.createCheckout('buyer-1', {
      listingId: 'listing-1',
      quantity: 1,
      shippingMethod: 'shipping',
      addressId: '00000000-0000-4000-8000-000000000002',
    });

    expect(result.totalCents).toBe(1500);
  });

  it('skips already paid orders on success webhook', async () => {
    prisma.order.findUnique.mockResolvedValue({
      id: 'order-1',
      status: OrderStatus.paid,
      buyerId: 'buyer-1',
      lines: [],
    });
    await service.handlePaymentSucceeded({ metadata: { orderId: 'order-1' } } as never);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('ignores failed webhook without order', async () => {
    await service.handlePaymentFailed({ metadata: {} } as never);
    expect(prisma.order.update).not.toHaveBeenCalled();
  });

  it('handles payment failed', async () => {
    prisma.order.findUnique.mockResolvedValue({
      id: 'order-1',
      buyerId: 'buyer-1',
      lines: [{ listingId: 'listing-1', quantity: 1 }],
    });
    prisma.order.update.mockResolvedValue({});

    await service.handlePaymentFailed({ metadata: { orderId: 'order-1' } } as never);

    expect(prisma.order.update).toHaveBeenCalled();
    expect(inventoryService.releaseForUser).toHaveBeenCalled();
  });

  it('confirms dev payment when enabled', async () => {
    stripeConnect.isDevPaymentEnabled.mockReturnValue(true);
    prisma.order.findFirst.mockResolvedValue({
      id: 'order-1',
      buyerId: 'buyer-1',
      status: OrderStatus.pending_payment,
      stripePaymentIntentId: 'pi_dev_order-1',
      totalCents: 2000,
      lines: [{ listingId: 'listing-1', quantity: 1 }],
    });
    prisma.order.findUnique.mockResolvedValue({
      id: 'order-1',
      status: OrderStatus.pending_payment,
      buyerId: 'buyer-1',
      totalCents: 2000,
      lines: [{ listingId: 'listing-1', quantity: 1 }],
    });
    prisma.$transaction.mockImplementation(async (fn) =>
      fn({
        order: { update: jest.fn() },
        payment: { create: jest.fn() },
        listing: { update: jest.fn() },
      }),
    );

    const result = await service.confirmDevPayment('buyer-1', 'order-1');
    expect(result.status).toBe(OrderStatus.paid);
  });

  it('rejects dev payment when disabled', async () => {
    stripeConnect.isDevPaymentEnabled.mockReturnValue(false);
    await expect(service.confirmDevPayment('buyer-1', 'order-1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
