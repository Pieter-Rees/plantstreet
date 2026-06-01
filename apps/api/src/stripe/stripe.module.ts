import { Module, forwardRef } from '@nestjs/common';
import { CheckoutModule } from '../checkout/checkout.module';
import { StripeConnectService } from './stripe-connect.service';
import { StripeWebhookController } from './stripe-webhook.controller';

@Module({
  imports: [forwardRef(() => CheckoutModule)],
  controllers: [StripeWebhookController],
  providers: [StripeConnectService],
  exports: [StripeConnectService],
})
export class StripeModule {}
