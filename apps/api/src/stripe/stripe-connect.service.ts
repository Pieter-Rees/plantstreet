import { Injectable } from '@nestjs/common';
import { SellerProfile } from '@prisma/client';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StripeConnectService {
  private stripe: Stripe;

  constructor(private prisma: PrismaService) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? 'sk_test_placeholder', {
      apiVersion: '2025-08-27.basil',
    });
  }

  getStripeClient(): Stripe {
    return this.stripe;
  }

  async ensureConnectAccount(profile: SellerProfile): Promise<string> {
    if (profile.stripeConnectId) {
      return profile.stripeConnectId;
    }
    const account = await this.stripe.accounts.create({
      type: 'express',
      country: profile.countryCode,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
      business_profile: {
        name: profile.shopName,
      },
    });
    await this.prisma.sellerProfile.update({
      where: { id: profile.id },
      data: { stripeConnectId: account.id },
    });
    return account.id;
  }

  async createAccountLink(accountId: string): Promise<string> {
    const link = await this.stripe.accountLinks.create({
      account: accountId,
      refresh_url:
        process.env.STRIPE_CONNECT_REFRESH_URL ?? 'http://localhost:3002/connect/refresh',
      return_url: process.env.STRIPE_CONNECT_RETURN_URL ?? 'http://localhost:3002/connect/return',
      type: 'account_onboarding',
    });
    return link.url;
  }

  async markOnboardingComplete(accountId: string): Promise<void> {
    const account = await this.stripe.accounts.retrieve(accountId);
    if (account.charges_enabled && account.payouts_enabled) {
      await this.prisma.sellerProfile.updateMany({
        where: { stripeConnectId: accountId },
        data: { stripeOnboardingComplete: true },
      });
    }
  }

  async createPaymentIntent(params: {
    amountCents: number;
    currency: string;
    connectedAccountId: string;
    platformFeeCents: number;
    metadata: Record<string, string>;
  }): Promise<Stripe.PaymentIntent> {
    if (this.isDevPaymentEnabled()) {
      return {
        id: `pi_dev_${params.metadata.orderId}`,
        client_secret: `dev_secret_${params.metadata.orderId}`,
      } as Stripe.PaymentIntent;
    }

    return this.stripe.paymentIntents.create({
      amount: params.amountCents,
      currency: params.currency.toLowerCase(),
      automatic_payment_methods: { enabled: true },
      application_fee_amount: params.platformFeeCents,
      transfer_data: { destination: params.connectedAccountId },
      metadata: params.metadata,
    });
  }

  isDevPaymentEnabled() {
    const key = process.env.STRIPE_SECRET_KEY ?? '';
    return (
      process.env.STRIPE_DEV_BYPASS === 'true' ||
      key.includes('placeholder') ||
      key === 'sk_test_ci'
    );
  }
}
