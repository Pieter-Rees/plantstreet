import { Test, TestingModule } from '@nestjs/testing';
import { UserRole } from '@prisma/client';
import { ComplianceController } from './compliance.controller';
import { ComplianceService } from './compliance.service';

describe('ComplianceController', () => {
  let controller: ComplianceController;
  const complianceService = {
    requestDataExport: jest.fn(),
    requestDataDeletion: jest.fn(),
    createReport: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ComplianceController],
      providers: [{ provide: ComplianceService, useValue: complianceService }],
    }).compile();
    controller = module.get(ComplianceController);
  });

  it('returns legal documents', () => {
    expect(controller.getPrivacyPolicy().title).toBe('Privacy Policy');
    expect(controller.getTerms().title).toBe('Terms of Service');
    expect(controller.getSellerAgreement().title).toBe('Seller Agreement');
  });

  it('exports user data', () => {
    complianceService.requestDataExport.mockResolvedValue({ requestId: 'r1' });
    const user = { id: 'u1', role: UserRole.buyer } as never;
    void controller.exportData(user);
    expect(complianceService.requestDataExport).toHaveBeenCalledWith('u1');
  });

  it('creates report', () => {
    complianceService.createReport.mockResolvedValue({ id: 'rep-1' });
    const user = { id: 'u1', role: UserRole.buyer } as never;
    void controller.report(user, { targetType: 'listing', targetId: 'l1', reason: 'spam' });
    expect(complianceService.createReport).toHaveBeenCalled();
  });
});
