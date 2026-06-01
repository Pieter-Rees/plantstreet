import { Module, forwardRef } from '@nestjs/common';
import { StripeModule } from '../stripe/stripe.module';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';
import { InventoryService } from './inventory.service';

@Module({
  imports: [forwardRef(() => StripeModule)],
  controllers: [CheckoutController],
  providers: [CheckoutService, InventoryService],
  exports: [CheckoutService],
})
export class CheckoutModule {}
