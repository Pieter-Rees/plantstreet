import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { User, UserRole } from '@prisma/client';
import { CurrentUser, Roles } from '../auth/decorators';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { OrdersService } from './orders.service';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Get('buyer')
  listBuyer(@CurrentUser() user: User) {
    return this.ordersService.listBuyerOrders(user.id);
  }

  @Get('seller')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  listSeller(@CurrentUser() user: User) {
    return this.ordersService.listSellerOrders(user.id);
  }

  @Get(':id')
  getOne(@CurrentUser() user: User, @Param('id') id: string) {
    return this.ordersService.getOrder(user.id, id, user.role);
  }

  @Post('seller/:id/ship')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  ship(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() body: { trackingNumber: string },
  ) {
    return this.ordersService.markShipped(user.id, id, body.trackingNumber);
  }
}
