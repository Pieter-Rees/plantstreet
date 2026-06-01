import { Injectable } from '@nestjs/common';
import { ReportStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SellersService } from '../sellers/sellers.service';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private sellersService: SellersService,
  ) {}

  async listOpenReports() {
    return this.prisma.report.findMany({
      where: { status: ReportStatus.open },
      include: { reporter: { select: { email: true, displayName: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async resolveReport(reportId: string, status: 'resolved' | 'dismissed') {
    return this.prisma.report.update({
      where: { id: reportId },
      data: { status, resolvedAt: new Date() },
    });
  }

  async suspendListing(listingId: string) {
    return this.prisma.listing.update({
      where: { id: listingId },
      data: { isActive: false },
    });
  }

  async suspendUser(userId: string) {
    await this.prisma.listing.updateMany({
      where: { seller: { userId } },
      data: { isActive: false },
    });
    return { suspended: true, userId };
  }

  async approveSellerApplication(applicationId: string) {
    return this.sellersService.approveApplication(applicationId);
  }

  async listPendingApplications() {
    return this.prisma.sellerApplication.findMany({
      where: { status: 'pending' },
      include: { user: { select: { email: true, displayName: true } } },
    });
  }
}
