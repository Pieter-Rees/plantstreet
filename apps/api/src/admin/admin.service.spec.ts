import { Test, TestingModule } from '@nestjs/testing';
import { AdminService } from './admin.service';
import { PrismaService } from '../prisma/prisma.service';
import { SellersService } from '../sellers/sellers.service';

describe('AdminService', () => {
  let service: AdminService;
  const prisma = {
    report: { findMany: jest.fn(), update: jest.fn() },
    listing: { update: jest.fn(), updateMany: jest.fn() },
    sellerApplication: { findMany: jest.fn() },
  };
  const sellersService = { approveApplication: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        { provide: PrismaService, useValue: prisma },
        { provide: SellersService, useValue: sellersService },
      ],
    }).compile();
    service = module.get(AdminService);
  });

  it('lists open reports', async () => {
    prisma.report.findMany.mockResolvedValue([{ id: 'r1' }]);
    const reports = await service.listOpenReports();
    expect(reports).toHaveLength(1);
  });

  it('resolves report', async () => {
    prisma.report.update.mockResolvedValue({ id: 'r1', status: 'resolved' });
    const report = await service.resolveReport('r1', 'resolved');
    expect(report.status).toBe('resolved');
  });

  it('suspends listing', async () => {
    prisma.listing.update.mockResolvedValue({ id: 'l1', isActive: false });
    const listing = await service.suspendListing('l1');
    expect(listing.isActive).toBe(false);
  });

  it('suspends user listings', async () => {
    const result = await service.suspendUser('u1');
    expect(result.suspended).toBe(true);
    expect(prisma.listing.updateMany).toHaveBeenCalled();
  });

  it('delegates application approval', async () => {
    sellersService.approveApplication.mockResolvedValue({ id: 'sp1' });
    const profile = await service.approveSellerApplication('app-1');
    expect(profile.id).toBe('sp1');
  });

  it('lists pending applications', async () => {
    prisma.sellerApplication.findMany.mockResolvedValue([{ id: 'app-1' }]);
    const apps = await service.listPendingApplications();
    expect(apps).toHaveLength(1);
  });
});
