import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CheckoutInput, PLATFORM_FEE_BPS } from '@plantstreet/shared';
import { FulfillmentMethod, OrderStatus } from '@prisma/client';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';
import { StripeConnectService } from '../stripe/stripe-connect.service';
import { InventoryService } from './inventory.service';

@Injectable()
export class CheckoutService {
  constructor(
    private prisma: PrismaService,
    private stripeConnect: StripeConnectService,
    private inventoryService: InventoryService,
  ) {}

  async createCheckout(
    userId: string,
    input: CheckoutInput,
    options?: { unitPriceCents?: number },
  ) {
    const listing = await this.prisma.listing.findUnique({
      where: { id: input.listingId },
      include: { seller: true },
    });
    if (!listing || !listing.isActive) {
      throw new NotFoundException('Listing not found');
    }
    if (listing.seller.vacationMode) {
      throw new BadRequestException('Seller is on vacation');
    }
    if (!listing.seller.stripeConnectId || !listing.seller.stripeOnboardingComplete) {
      throw new BadRequestException('Seller cannot accept payments yet');
    }

    await this.inventoryService.reserveInventory({
      listingId: input.listingId,
      userId,
      quantity: input.quantity,
      liveShowId: input.liveShowId,
    });

    const unitPriceCents = options?.unitPriceCents ?? listing.priceCents;
    const subtotalCents = unitPriceCents * input.quantity;
    const shippingCents =
      input.shippingMethod === 'shipping' ? listing.shippingPriceCents * input.quantity : 0;
    const taxableCents = subtotalCents + shippingCents;
    const platformFeeCents = Math.round((taxableCents * PLATFORM_FEE_BPS) / 10000);
    const totalCents = taxableCents;

    let shippingAddressJson: string | undefined;
    if (input.shippingMethod === 'shipping') {
      if (!input.addressId) {
        throw new BadRequestException('Address required for shipping');
      }
      const address = await this.prisma.address.findFirst({
        where: { id: input.addressId, userId },
      });
      if (!address) {
        throw new NotFoundException('Address not found');
      }
      shippingAddressJson = JSON.stringify(address);
    }

    const order = await this.prisma.order.create({
      data: {
        buyerId: userId,
        sellerId: listing.sellerId,
        liveShowId: input.liveShowId,
        status: OrderStatus.pending_payment,
        fulfillmentMethod:
          input.shippingMethod === 'local_pickup'
            ? FulfillmentMethod.local_pickup
            : FulfillmentMethod.shipping,
        subtotalCents,
        shippingCents,
        platformFeeCents,
        totalCents,
        shippingAddressJson,
        lines: {
          create: {
            listingId: listing.id,
            title: listing.title,
            quantity: input.quantity,
            unitCents: unitPriceCents,
            totalCents: subtotalCents,
          },
        },
      },
      include: { lines: true },
    });

    const paymentIntent = await this.stripeConnect.createPaymentIntent({
      amountCents: totalCents,
      currency: 'eur',
      connectedAccountId: listing.seller.stripeConnectId,
      platformFeeCents,
      metadata: { orderId: order.id },
    });

    await this.prisma.order.update({
      where: { id: order.id },
      data: { stripePaymentIntentId: paymentIntent.id },
    });

    return {
      orderId: order.id,
      clientSecret: paymentIntent.client_secret,
      totalCents,
      devMode: paymentIntent.id.startsWith('pi_dev_'),
    };
  }

  async confirmDevPayment(userId: string, orderId: string) {
    if (!this.stripeConnect.isDevPaymentEnabled()) {
      throw new BadRequestException('Dev payment confirmation is disabled');
    }

    const order = await this.prisma.order.findFirst({
      where: { id: orderId, buyerId: userId },
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    if (order.status !== OrderStatus.pending_payment) {
      throw new BadRequestException('Order is not awaiting payment');
    }

    await this.handlePaymentSucceeded({
      id: order.stripePaymentIntentId ?? `pi_dev_${order.id}`,
      metadata: { orderId: order.id },
      latest_charge: `ch_dev_${order.id}`,
    } as unknown as Stripe.PaymentIntent);

    return { orderId, status: OrderStatus.paid };
  }

  async handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent) {
    const orderId = paymentIntent.metadata.orderId;
    if (!orderId) {
      return;
    }
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { lines: true },
    });
    if (!order || order.status === OrderStatus.paid) {
      return;
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.paid },
      });
      await tx.payment.create({
        data: {
          orderId,
          stripeChargeId: paymentIntent.latest_charge as string,
          amountCents: order.totalCents,
          status: 'succeeded',
        },
      });
      for (const line of order.lines) {
        await tx.listing.update({
          where: { id: line.listingId },
          data: { quantityAvailable: { decrement: line.quantity } },
        });
      }
    });
    await this.inventoryService.releaseForUser(order.lines[0].listingId, order.buyerId);
  }

  async handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
    const orderId = paymentIntent.metadata.orderId;
    if (!orderId) {
      return;
    }
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { lines: true },
    });
    if (!order) {
      return;
    }
    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.cancelled },
    });
    if (order.lines[0]) {
      await this.inventoryService.releaseForUser(order.lines[0].listingId, order.buyerId);
    }
  }
}
