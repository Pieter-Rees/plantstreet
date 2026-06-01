const mockAccountsCreate = jest.fn();
const mockAccountsRetrieve = jest.fn();
const mockAccountLinksCreate = jest.fn();
const mockPaymentIntentsCreate = jest.fn();

jest.mock('stripe', () => {
  return jest.fn().mockImplementation(() => ({
    accounts: {
      create: mockAccountsCreate,
      retrieve: mockAccountsRetrieve,
    },
    accountLinks: { create: mockAccountLinksCreate },
    paymentIntents: { create: mockPaymentIntentsCreate },
    webhooks: { constructEvent: jest.fn() },
  }));
});

import { Test, TestingModule } from '@nestjs/testing';
import { StripeConnectService } from './stripe-connect.service';
import { PrismaService } from '../prisma/prisma.service';

describe('StripeConnectService', () => {
  let service: StripeConnectService;
  const prisma = { sellerProfile: { update: jest.fn(), updateMany: jest.fn() } };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [StripeConnectService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get(StripeConnectService);
  });

  it('returns stripe client', () => {
    expect(service.getStripeClient()).toBeDefined();
  });

  it('reuses existing connect account', async () => {
    const id = await service.ensureConnectAccount({
      id: 'sp1',
      stripeConnectId: 'acct_existing',
      countryCode: 'NL',
      shopName: 'Plants',
    } as never);
    expect(id).toBe('acct_existing');
    expect(mockAccountsCreate).not.toHaveBeenCalled();
  });

  it('creates connect account when missing', async () => {
    mockAccountsCreate.mockResolvedValue({ id: 'acct_new' });
    prisma.sellerProfile.update.mockResolvedValue({});
    const id = await service.ensureConnectAccount({
      id: 'sp1',
      stripeConnectId: null,
      countryCode: 'NL',
      shopName: 'Plants',
    } as never);
    expect(id).toBe('acct_new');
  });

  it('creates account onboarding link', async () => {
    mockAccountLinksCreate.mockResolvedValue({ url: 'https://connect.stripe.test' });
    const url = await service.createAccountLink('acct_1');
    expect(url).toContain('stripe');
  });

  it('skips onboarding update when charges disabled', async () => {
    mockAccountsRetrieve.mockResolvedValue({ charges_enabled: false, payouts_enabled: false });
    await service.markOnboardingComplete('acct_1');
    expect(prisma.sellerProfile.updateMany).not.toHaveBeenCalled();
  });

  it('marks onboarding complete when charges enabled', async () => {
    mockAccountsRetrieve.mockResolvedValue({ charges_enabled: true, payouts_enabled: true });
    prisma.sellerProfile.updateMany.mockResolvedValue({ count: 1 });
    await service.markOnboardingComplete('acct_1');
    expect(prisma.sellerProfile.updateMany).toHaveBeenCalled();
  });

  it('creates payment intent', async () => {
    mockPaymentIntentsCreate.mockResolvedValue({ id: 'pi_1' });
    const intent = await service.createPaymentIntent({
      amountCents: 1000,
      currency: 'eur',
      connectedAccountId: 'acct_1',
      platformFeeCents: 100,
      metadata: { orderId: 'o1' },
    });
    expect(intent.id).toBe('pi_1');
  });
});
