import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

describe('UsersController', () => {
  let controller: UsersController;
  const usersService = {
    getMe: jest.fn(),
    listAddresses: jest.fn(),
    createAddress: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: usersService }],
    }).compile();
    controller = module.get(UsersController);
  });

  it('delegates to users service', async () => {
    usersService.getMe.mockResolvedValue({ id: 'u1' });
    usersService.listAddresses.mockResolvedValue([]);
    usersService.createAddress.mockResolvedValue({ id: 'a1' });

    const user = { id: 'u1' } as never;
    await expect(controller.getMe(user)).resolves.toEqual({ id: 'u1' });
    await expect(controller.listAddresses(user)).resolves.toEqual([]);
    await expect(
      controller.createAddress(user, {
        line1: 'Main',
        city: 'AMS',
        postalCode: '1011',
        countryCode: 'NL',
      }),
    ).resolves.toEqual({ id: 'a1' });
  });
});
