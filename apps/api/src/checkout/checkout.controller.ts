import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { checkoutSchema, confirmDevPaymentSchema } from '@plantstreet/shared';
import { User } from '@prisma/client';
import { CurrentUser } from '../auth/decorators';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { parseBody } from '../utils/parse-body';
import { CheckoutService } from './checkout.service';

@Controller('checkout')
@UseGuards(JwtAuthGuard)
export class CheckoutController {
  constructor(private checkoutService: CheckoutService) {}

  @Post()
  create(@CurrentUser() user: User, @Body() body: unknown) {
    const input = parseBody(checkoutSchema, body);
    return this.checkoutService.createCheckout(user.id, input);
  }

  @Post('dev-confirm')
  confirmDevPayment(@CurrentUser() user: User, @Body() body: unknown) {
    const input = parseBody(confirmDevPaymentSchema, body);
    return this.checkoutService.confirmDevPayment(user.id, input.orderId);
  }
}
