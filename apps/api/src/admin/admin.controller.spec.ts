import { Test, TestingModule } from '@nestjs/testing';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

describe('AdminController', () => {
  let controller: AdminController;
  const adminService = {
    listOpenReports: jest.fn(),
    resolveReport: jest.fn(),
    listPendingApplications: jest.fn(),
    approveSellerApplication: jest.fn(),
    suspendListing: jest.fn(),
    suspendUser: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdminController],
      providers: [{ provide: AdminService, useValue: adminService }],
    }).compile();
    controller = module.get(AdminController);
  });

  it('delegates admin operations', async () => {
    adminService.listOpenReports.mockResolvedValue([]);
    adminService.resolveReport.mockResolvedValue({ id: 'r1' });
    adminService.listPendingApplications.mockResolvedValue([]);
    adminService.approveSellerApplication.mockResolvedValue({ id: 'sp1' });
    adminService.suspendListing.mockResolvedValue({ id: 'l1' });
    adminService.suspendUser.mockResolvedValue({ suspended: true });

    await controller.listReports();
    await controller.resolveReport('r1', { status: 'resolved' });
    await controller.listApplications();
    await controller.approveApplication('app-1');
    await controller.suspendListing('l1');
    await controller.suspendUser('u1');

    expect(adminService.suspendUser).toHaveBeenCalledWith('u1');
  });
});
