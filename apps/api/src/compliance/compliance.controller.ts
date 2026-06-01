import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { User } from '@prisma/client';
import { CurrentUser } from '../auth/decorators';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ComplianceService } from './compliance.service';

@Controller('compliance')
export class ComplianceController {
  constructor(private complianceService: ComplianceService) {}

  @Get('legal/privacy')
  getPrivacyPolicy() {
    return {
      title: 'Privacy Policy',
      summary: 'Plantstreet processes personal data under GDPR for EU users.',
      contact: 'privacy@plantstreet.eu',
    };
  }

  @Get('legal/terms')
  getTerms() {
    return {
      title: 'Terms of Service',
      summary: 'Marketplace terms for buyers and sellers on Plantstreet.',
    };
  }

  @Get('legal/seller-agreement')
  getSellerAgreement() {
    return {
      title: 'Seller Agreement',
      summary: 'Obligations for EU sellers including VAT and consumer rights.',
    };
  }

  @Post('gdpr/export')
  @UseGuards(JwtAuthGuard)
  exportData(@CurrentUser() user: User) {
    return this.complianceService.requestDataExport(user.id);
  }

  @Post('gdpr/delete')
  @UseGuards(JwtAuthGuard)
  deleteData(@CurrentUser() user: User) {
    return this.complianceService.requestDataDeletion(user.id);
  }

  @Post('reports')
  @UseGuards(JwtAuthGuard)
  report(
    @CurrentUser() user: User,
    @Body() body: { targetType: string; targetId: string; reason: string },
  ) {
    return this.complianceService.createReport(user.id, body);
  }
}
