import { Body, Controller, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { createListingSchema } from '@plantstreet/shared';
import { User, UserRole } from '@prisma/client';
import { CurrentUser, Roles } from '../auth/decorators';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { CatalogService } from './catalog.service';

@Controller('catalog')
export class CatalogController {
  constructor(private catalogService: CatalogService) {}

  @Get('listings')
  browse(@Query('page') page?: string, @Query('pageSize') pageSize?: string) {
    return this.catalogService.browseListings(
      page ? parseInt(page, 10) : 1,
      pageSize ? parseInt(pageSize, 10) : 20,
    );
  }

  @Get('listings/:id')
  getListing(@Param('id') id: string) {
    return this.catalogService.getListing(id);
  }

  @Get('seller/listings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  listMine(@CurrentUser() user: User) {
    return this.catalogService.listSellerListings(user.id);
  }

  @Post('seller/listings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  create(@CurrentUser() user: User, @Body() body: unknown) {
    const input = createListingSchema.parse(body);
    const imageUrls = Array.isArray((body as { imageUrls?: string[] }).imageUrls)
      ? (body as { imageUrls: string[] }).imageUrls
      : [];
    return this.catalogService.createListing(user.id, input, imageUrls);
  }

  @Put('seller/listings/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  update(@CurrentUser() user: User, @Param('id') id: string, @Body() body: unknown) {
    const input = createListingSchema.partial().parse(body);
    return this.catalogService.updateListing(user.id, id, input);
  }
}
