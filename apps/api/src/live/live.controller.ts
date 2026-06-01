import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  placeLiveBidSchema,
  scheduleLiveShowSchema,
  startLiveAuctionSchema,
} from '@plantstreet/shared';
import { User, UserRole } from '@prisma/client';
import { CurrentUser, Roles } from '../auth/decorators';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { parseBody } from '../utils/parse-body';
import { LiveAuctionService } from './live-auction.service';
import { LiveService } from './live.service';

@Controller('live')
export class LiveController {
  constructor(
    private liveService: LiveService,
    private liveAuctionService: LiveAuctionService,
  ) {}

  @Get('shows')
  listPublic() {
    return this.liveService.listLiveAndUpcoming();
  }

  @Get('shows/:id')
  getShow(@Param('id') id: string) {
    return this.liveService.getLiveShow(id);
  }

  @Get('shows/:id/auction')
  getAuction(@Param('id') id: string) {
    return this.liveAuctionService.getActiveAuction(id);
  }

  @Get('shows/:id/viewer-token')
  @UseGuards(JwtAuthGuard)
  getViewerToken(@Param('id') id: string, @CurrentUser() user: User) {
    return this.liveService.getViewerCredentials(id, user.id);
  }

  @Post('shows/:id/bids')
  @UseGuards(JwtAuthGuard)
  placeBid(@Param('id') id: string, @CurrentUser() user: User, @Body() body: unknown) {
    const input = parseBody(placeLiveBidSchema, body);
    return this.liveAuctionService.placeBid(user.id, id, input);
  }

  @Post('shows/:id/buy-now')
  @UseGuards(JwtAuthGuard)
  buyNow(@Param('id') id: string, @CurrentUser() user: User) {
    return this.liveAuctionService.buyNow(user.id, id);
  }

  @Get('seller/shows')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  listSellerShows(@CurrentUser() user: User) {
    return this.liveService.listSellerShows(user.id);
  }

  @Post('seller/shows')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  schedule(@CurrentUser() user: User, @Body() body: unknown) {
    const input = parseBody(scheduleLiveShowSchema, body);
    return this.liveService.scheduleShow(user.id, input);
  }

  @Post('seller/shows/:id/start')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  start(@CurrentUser() user: User, @Param('id') id: string) {
    return this.liveService.startShow(user.id, id);
  }

  @Post('seller/shows/:id/end')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  end(@CurrentUser() user: User, @Param('id') id: string) {
    return this.liveService.endShow(user.id, id);
  }

  @Get('seller/shows/:id/host-token')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  hostToken(@CurrentUser() user: User, @Param('id') id: string) {
    return this.liveService.getHostCredentials(user.id, id);
  }

  @Post('seller/shows/:id/pin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  pin(@CurrentUser() user: User, @Param('id') id: string, @Body() body: { listingId: string }) {
    return this.liveService.pinProduct(user.id, id, body.listingId);
  }

  @Post('seller/shows/:id/unpin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  unpin(@CurrentUser() user: User, @Param('id') id: string, @Body() body: { listingId: string }) {
    return this.liveService.unpinProduct(user.id, id, body.listingId);
  }

  @Post('seller/shows/:id/auction/start')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  startAuction(@CurrentUser() user: User, @Param('id') id: string, @Body() body: unknown) {
    const input = parseBody(startLiveAuctionSchema, body);
    return this.liveAuctionService.startAuction(user.id, id, input);
  }

  @Post('seller/shows/:id/auction/close')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.seller, UserRole.admin)
  closeAuction(@CurrentUser() user: User, @Param('id') id: string) {
    return this.liveAuctionService.closeAuction(user.id, id);
  }
}
