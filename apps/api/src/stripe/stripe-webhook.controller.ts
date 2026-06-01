import { Controller, Headers, Post, RawBodyRequest, Req } from '@nestjs/common';
import { Request } from 'express';
import Stripe from 'stripe';
import { CheckoutService } from '../checkout/checkout.service';
import { StripeConnectService } from './stripe-connect.service';

@Controller('stripe')
export class StripeWebhookController {
  constructor(
    private stripeConnect: StripeConnectService,
    private checkoutService: CheckoutService,
  ) {}

  @Post('webhook')
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string,
  ) {
    const stripe = this.stripeConnect.getStripeClient();
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET ?? '';
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(req.rawBody as Buffer, signature, webhookSecret);
    } catch {
      return { received: false };
    }

    switch (event.type) {
      case 'payment_intent.succeeded':
        await this.checkoutService.handlePaymentSucceeded(
          event.data.object as Stripe.PaymentIntent,
        );
        break;
      case 'payment_intent.payment_failed':
        await this.checkoutService.handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;
      case 'account.updated':
        await this.stripeConnect.markOnboardingComplete((event.data.object as Stripe.Account).id);
        break;
      default:
        break;
    }
    return { received: true };
  }
}
