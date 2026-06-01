import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ComplianceService } from './compliance.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ComplianceService', () => {
  let service: ComplianceService;
  const prisma = {
    gdprRequest: {
      create: jest.fn(),
      update: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    report: {
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [ComplianceService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get(ComplianceService);
  });

  it('creates a report', async () => {
    prisma.report.create.mockResolvedValue({ id: 'report-1' });
    const result = await service.createReport('user-1', {
      targetType: 'listing',
      targetId: 'listing-1',
      reason: 'spam',
    });
    expect(result).toEqual({ id: 'report-1' });
  });

  it('exports user data and marks request completed', async () => {
    prisma.gdprRequest.create.mockResolvedValue({ id: 'req-1' });
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-1',
      email: 'buyer@plantstreet.eu',
      passwordHash: 'secret',
      displayName: 'Buyer',
      addresses: [],
      orders: [],
      sellerProfile: null,
      chatMessages: [],
    });
    prisma.gdprRequest.update.mockResolvedValue({});

    const result = await service.requestDataExport('user-1');

    expect(result.requestId).toBe('req-1');
    expect(result.data).not.toHaveProperty('passwordHash');
    expect(prisma.gdprRequest.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'completed' }),
      }),
    );
  });

  it('throws when exporting unknown user', async () => {
    prisma.gdprRequest.create.mockResolvedValue({ id: 'req-1' });
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.requestDataExport('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('requests data deletion', async () => {
    prisma.gdprRequest.create.mockResolvedValue({ id: 'req-del' });
    prisma.user.update.mockResolvedValue({});
    prisma.gdprRequest.update.mockResolvedValue({});

    const result = await service.requestDataDeletion('user-1');

    expect(result.status).toBe('completed');
    expect(prisma.user.update).toHaveBeenCalled();
  });
});
