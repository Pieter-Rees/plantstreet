import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { InventoryService } from './inventory.service';
import { PrismaService } from '../prisma/prisma.service';

describe('InventoryService', () => {
  let service: InventoryService;
  const prisma = {
    inventoryReservation: {
      deleteMany: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
    },
    listing: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [InventoryService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get(InventoryService);
  });

  it('reserves inventory when stock is available', async () => {
    prisma.listing.findUnique.mockResolvedValue({
      id: 'listing-1',
      isActive: true,
      quantityAvailable: 5,
    });
    prisma.inventoryReservation.findMany.mockResolvedValue([]);
    prisma.inventoryReservation.create.mockResolvedValue({ id: 'res-1' });

    const result = await service.reserveInventory({
      listingId: 'listing-1',
      userId: 'user-1',
      quantity: 2,
    });

    expect(result).toEqual({ id: 'res-1' });
    expect(prisma.inventoryReservation.create).toHaveBeenCalled();
  });

  it('throws when listing is inactive', async () => {
    prisma.listing.findUnique.mockResolvedValue(null);

    await expect(
      service.reserveInventory({
        listingId: 'missing',
        userId: 'user-1',
        quantity: 1,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('throws when insufficient inventory', async () => {
    prisma.listing.findUnique.mockResolvedValue({
      id: 'listing-1',
      isActive: true,
      quantityAvailable: 1,
    });
    prisma.inventoryReservation.findMany.mockResolvedValue([{ quantity: 1 }]);

    await expect(
      service.reserveInventory({
        listingId: 'listing-1',
        userId: 'user-1',
        quantity: 1,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('releases reservations for user', async () => {
    await service.releaseForUser('listing-1', 'user-1');
    expect(prisma.inventoryReservation.deleteMany).toHaveBeenCalledWith({
      where: { listingId: 'listing-1', userId: 'user-1' },
    });
  });

  it('commits sale by decrementing quantity', async () => {
    prisma.listing.update.mockResolvedValue({});
    await service.commitSale('listing-1', 2);
    expect(prisma.listing.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'listing-1' },
        data: { quantityAvailable: { decrement: 2 } },
      }),
    );
  });
});
