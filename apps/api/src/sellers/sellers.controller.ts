import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { sellerApplicationSchema } from '@plantstreet/shared';
import { User, UserRole } from '@prisma/client';
import { CurrentUser, Roles } from '../auth/decorators';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { SellersService } from './sellers.service';

@Controller('sellers')
export class SellersController {
  constructor(private sellersService: SellersService) {}

  @Post('apply')
  @UseGuards(JwtAuthGuard)
  apply(@CurrentUser() user: User, @Body() body: unknown) {
    const input = sellerApplicationSchema.parse(body);
    return this.sellersService.apply(user, input);
  }

  @Get('me/profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  getMyProfile(@CurrentUser() user: User) {
    return this.sellersService.getMySellerProfile(user.id);
  }

  @Put('me/settings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  updateSettings(
    @CurrentUser() user: User,
    @Body()
    body: {
      vacationMode?: boolean;
      returnPolicy?: string;
      shippingProfile?: {
        shipFromLine1: string;
        shipFromCity: string;
        shipFromPostal: string;
        shipFromCountry: string;
        euZonesJson?: string;
      };
    },
  ) {
    return this.sellersService.updateStoreSettings(user.id, body);
  }

  @Post('me/stripe/onboard')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  stripeOnboard(@CurrentUser() user: User) {
    return this.sellersService.createConnectOnboardingLink(user.id);
  }

  @Post(':sellerId/follow')
  @UseGuards(JwtAuthGuard)
  follow(@CurrentUser() user: User, @Param('sellerId') sellerId: string) {
    return this.sellersService.followSeller(user.id, sellerId);
  }

  @Get(':slug')
  getBySlug(@Param('slug') slug: string) {
    return this.sellersService.getSellerBySlug(slug);
  }
}
