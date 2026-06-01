import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ComplianceService {
  constructor(private prisma: PrismaService) {}

  async requestDataExport(userId: string) {
    const request = await this.prisma.gdprRequest.create({
      data: { userId, type: 'export' },
    });
    const userData = await this.buildUserExport(userId);
    await this.prisma.gdprRequest.update({
      where: { id: request.id },
      data: { status: 'completed', completedAt: new Date() },
    });
    return { requestId: request.id, data: userData };
  }

  async requestDataDeletion(userId: string) {
    const request = await this.prisma.gdprRequest.create({
      data: { userId, type: 'delete' },
    });
    await this.anonymizeUser(userId);
    await this.prisma.gdprRequest.update({
      where: { id: request.id },
      data: { status: 'completed', completedAt: new Date() },
    });
    return { requestId: request.id, status: 'completed' };
  }

  async createReport(
    reporterId: string,
    data: { targetType: string; targetId: string; reason: string },
  ) {
    return this.prisma.report.create({
      data: { reporterId, ...data },
    });
  }

  private async buildUserExport(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        addresses: true,
        orders: { include: { lines: true } },
        sellerProfile: true,
        chatMessages: true,
      },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const { passwordHash: _removed, ...safeUser } = user;
    return safeUser;
  }

  private async anonymizeUser(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        email: `deleted-${userId}@plantstreet.invalid`,
        displayName: 'Deleted User',
        passwordHash: 'deleted',
      },
    });
  }
}
