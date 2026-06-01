import { Test, TestingModule } from '@nestjs/testing';
import { UserRole } from '@prisma/client';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';

describe('CatalogController', () => {
  let controller: CatalogController;
  const catalogService = {
    browseListings: jest.fn(),
    getListing: jest.fn(),
    listSellerListings: jest.fn(),
    createListing: jest.fn(),
    updateListing: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CatalogController],
      providers: [{ provide: CatalogService, useValue: catalogService }],
    }).compile();
    controller = module.get(CatalogController);
  });

  it('browses and gets listings', async () => {
    catalogService.browseListings.mockResolvedValue({ items: [], total: 0 });
    catalogService.getListing.mockResolvedValue({ id: 'l1' });
    await controller.browse('2', '10');
    await controller.getListing('l1');
    expect(catalogService.browseListings).toHaveBeenCalledWith(2, 10);
    expect(catalogService.getListing).toHaveBeenCalledWith('l1');
  });

  it('manages seller listings', async () => {
    const user = { id: 'u1', role: UserRole.seller } as never;
    catalogService.listSellerListings.mockResolvedValue([]);
    catalogService.createListing.mockResolvedValue({ id: 'l1' });
    catalogService.updateListing.mockResolvedValue({ id: 'l1' });

    await controller.listMine(user);
    await controller.create(user, {
      title: 'Plant',
      priceCents: 100,
      quantity: 1,
      category: 'plants',
      allowsLocalPickup: false,
    });
    await controller.update(user, 'l1', { title: 'Updated Plant' });

    expect(catalogService.createListing).toHaveBeenCalled();
    expect(catalogService.updateListing).toHaveBeenCalled();
  });
});
