import { Test, TestingModule } from '@nestjs/testing';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';

describe('CheckoutController', () => {
  let controller: CheckoutController;
  const checkoutService = {
    createCheckout: jest.fn(),
    confirmDevPayment: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CheckoutController],
      providers: [{ provide: CheckoutService, useValue: checkoutService }],
    }).compile();
    controller = module.get(CheckoutController);
  });

  it('creates checkout', async () => {
    checkoutService.createCheckout.mockResolvedValue({ orderId: 'o1' });
    const user = { id: 'u1' } as never;
    const result = await controller.create(user, {
      listingId: '00000000-0000-4000-8000-000000000001',
      quantity: 1,
      shippingMethod: 'local_pickup',
    });
    expect(result.orderId).toBe('o1');
  });

  it('confirms dev payment', async () => {
    checkoutService.confirmDevPayment.mockResolvedValue({ orderId: 'o1', status: 'paid' });
    const user = { id: 'u1' } as never;
    const result = await controller.confirmDevPayment(user, {
      orderId: '00000000-0000-4000-8000-000000000001',
    });
    expect(result.status).toBe('paid');
  });
});
