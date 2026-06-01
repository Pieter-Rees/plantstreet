import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { AdminService } from './admin.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.admin)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('reports')
  listReports() {
    return this.adminService.listOpenReports();
  }

  @Post('reports/:id/resolve')
  resolveReport(@Param('id') id: string, @Body() body: { status: 'resolved' | 'dismissed' }) {
    return this.adminService.resolveReport(id, body.status);
  }

  @Get('seller-applications')
  listApplications() {
    return this.adminService.listPendingApplications();
  }

  @Post('seller-applications/:id/approve')
  approveApplication(@Param('id') id: string) {
    return this.adminService.approveSellerApplication(id);
  }

  @Post('listings/:id/suspend')
  suspendListing(@Param('id') id: string) {
    return this.adminService.suspendListing(id);
  }

  @Post('users/:id/suspend')
  suspendUser(@Param('id') id: string) {
    return this.adminService.suspendUser(id);
  }
}
