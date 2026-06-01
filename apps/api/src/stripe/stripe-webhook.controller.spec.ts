const constructEvent = jest.fn();

jest.mock('stripe', () => {
  return jest.fn().mockImplementation(() => ({
    webhooks: { constructEvent },
    accounts: { create: jest.fn(), retrieve: jest.fn() },
    accountLinks: { create: jest.fn() },
    paymentIntents: { create: jest.fn() },
  }));
});

import { Test, TestingModule } from '@nestjs/testing';
import { StripeWebhookController } from './stripe-webhook.controller';
import { StripeConnectService } from './stripe-connect.service';
import { CheckoutService } from '../checkout/checkout.service';

describe('StripeWebhookController', () => {
  let controller: StripeWebhookController;
  const stripeConnect = { getStripeClient: jest.fn(), markOnboardingComplete: jest.fn() };
  const checkoutService = {
    handlePaymentSucceeded: jest.fn(),
    handlePaymentFailed: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    stripeConnect.getStripeClient.mockReturnValue({
      webhooks: { constructEvent },
    });
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StripeWebhookController],
      providers: [
        { provide: StripeConnectService, useValue: stripeConnect },
        { provide: CheckoutService, useValue: checkoutService },
      ],
    }).compile();
    controller = module.get(StripeWebhookController);
  });

  it('returns false on invalid signature', async () => {
    constructEvent.mockImplementation(() => {
      throw new Error('bad sig');
    });
    const result = await controller.handleWebhook({ rawBody: Buffer.from('{}') } as never, 'sig');
    expect(result).toEqual({ received: false });
  });

  it('handles payment_intent.succeeded', async () => {
    constructEvent.mockReturnValue({
      type: 'payment_intent.succeeded',
      data: { object: { id: 'pi_1', metadata: {} } },
    });
    const result = await controller.handleWebhook({ rawBody: Buffer.from('{}') } as never, 'sig');
    expect(result).toEqual({ received: true });
    expect(checkoutService.handlePaymentSucceeded).toHaveBeenCalled();
  });

  it('handles payment_intent.payment_failed', async () => {
    constructEvent.mockReturnValue({
      type: 'payment_intent.payment_failed',
      data: { object: { id: 'pi_1', metadata: {} } },
    });
    await controller.handleWebhook({ rawBody: Buffer.from('{}') } as never, 'sig');
    expect(checkoutService.handlePaymentFailed).toHaveBeenCalled();
  });

  it('ignores unknown event types', async () => {
    constructEvent.mockReturnValue({ type: 'customer.created', data: { object: {} } });
    const result = await controller.handleWebhook({ rawBody: Buffer.from('{}') } as never, 'sig');
    expect(result).toEqual({ received: true });
  });

  it('handles account.updated', async () => {
    constructEvent.mockReturnValue({
      type: 'account.updated',
      data: { object: { id: 'acct_1' } },
    });
    await controller.handleWebhook({ rawBody: Buffer.from('{}') } as never, 'sig');
    expect(stripeConnect.markOnboardingComplete).toHaveBeenCalledWith('acct_1');
  });
});
