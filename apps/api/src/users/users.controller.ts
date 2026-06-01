import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  getMe(@CurrentUser() user: { id: string }) {
    return this.usersService.getMe(user.id);
  }

  @Get('me/addresses')
  listAddresses(@CurrentUser() user: { id: string }) {
    return this.usersService.listAddresses(user.id);
  }

  @Post('me/addresses')
  createAddress(
    @CurrentUser() user: { id: string },
    @Body()
    body: {
      label?: string;
      line1: string;
      line2?: string;
      city: string;
      postalCode: string;
      countryCode: string;
      isDefault?: boolean;
    },
  ) {
    return this.usersService.createAddress(user.id, body);
  }
}
