import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';

describe('UsersService', () => {
  let service: UsersService;
  const prisma = {
    user: { findUnique: jest.fn() },
    address: { updateMany: jest.fn(), create: jest.fn(), findMany: jest.fn() },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get(UsersService);
  });

  it('returns user profile', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'a@b.eu',
      displayName: 'Buyer',
      role: 'buyer',
    });
    const user = await service.getMe('u1');
    expect(user.email).toBe('a@b.eu');
  });

  it('throws when user missing', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.getMe('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('creates address and clears other defaults', async () => {
    prisma.address.updateMany.mockResolvedValue({ count: 1 });
    prisma.address.create.mockResolvedValue({ id: 'addr-1' });
    const address = await service.createAddress('u1', {
      line1: 'Street 1',
      city: 'Amsterdam',
      postalCode: '1011',
      countryCode: 'NL',
      isDefault: true,
    });
    expect(address.id).toBe('addr-1');
    expect(prisma.address.updateMany).toHaveBeenCalled();
  });

  it('lists addresses', async () => {
    prisma.address.findMany.mockResolvedValue([{ id: 'addr-1' }]);
    const list = await service.listAddresses('u1');
    expect(list).toHaveLength(1);
  });
});
