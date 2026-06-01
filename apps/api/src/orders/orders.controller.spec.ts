import { Test, TestingModule } from '@nestjs/testing';
import { UserRole } from '@prisma/client';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

describe('OrdersController', () => {
  let controller: OrdersController;
  const ordersService = {
    listBuyerOrders: jest.fn(),
    listSellerOrders: jest.fn(),
    getOrder: jest.fn(),
    markShipped: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrdersController],
      providers: [{ provide: OrdersService, useValue: ordersService }],
    }).compile();
    controller = module.get(OrdersController);
  });

  it('delegates order operations', async () => {
    const user = { id: 'u1', role: UserRole.seller } as never;
    ordersService.listBuyerOrders.mockResolvedValue([]);
    ordersService.listSellerOrders.mockResolvedValue([]);
    ordersService.getOrder.mockResolvedValue({ id: 'o1' });
    ordersService.markShipped.mockResolvedValue({ id: 'o1', status: 'shipped' });

    await controller.listBuyer(user);
    await controller.listSeller(user);
    await controller.getOne(user, 'o1');
    await controller.ship(user, 'o1', { trackingNumber: 'TRACK' });

    expect(ordersService.markShipped).toHaveBeenCalledWith('u1', 'o1', 'TRACK');
  });
});
