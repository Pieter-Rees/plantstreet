import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CatalogService } from './catalog.service';
import { PrismaService } from '../prisma/prisma.service';
import { SellersService } from '../sellers/sellers.service';

describe('CatalogService', () => {
  let service: CatalogService;
  const prisma = {
    listing: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };
  const sellersService = {
    getMySellerProfile: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CatalogService,
        { provide: PrismaService, useValue: prisma },
        { provide: SellersService, useValue: sellersService },
      ],
    }).compile();
    service = module.get(CatalogService);
  });

  it('throws when listing inactive on browse get', async () => {
    prisma.listing.findUnique.mockResolvedValue({ id: 'l1', isActive: false });
    await expect(service.getListing('l1')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('returns listing by id', async () => {
    prisma.listing.findUnique.mockResolvedValue({
      id: 'listing-1',
      isActive: true,
      title: 'Anthurium',
      images: [],
      seller: { shopName: 'Plants NL' },
    });

    const listing = await service.getListing('listing-1');
    expect(listing.title).toBe('Anthurium');
  });

  it('throws when listing is missing or inactive', async () => {
    prisma.listing.findUnique.mockResolvedValue(null);
    await expect(service.getListing('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('browses active listings with pagination', async () => {
    prisma.listing.findMany.mockResolvedValue([{ id: 'l1' }]);
    prisma.listing.count.mockResolvedValue(1);

    const result = await service.browseListings(1, 20);

    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(1);
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(20);
  });

  it('creates listing for seller', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.listing.create.mockResolvedValue({ id: 'l1', title: 'Fern' });

    const listing = await service.createListing(
      'u1',
      {
        title: 'Fern',
        priceCents: 500,
        quantity: 3,
        category: 'plants',
        allowsLocalPickup: true,
      },
      ['https://img.test/1.jpg'],
    );

    expect(listing.title).toBe('Fern');
  });

  it('updates listing', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.listing.findFirst.mockResolvedValue({ id: 'l1', sellerId: 'sp1' });
    prisma.listing.update.mockResolvedValue({ id: 'l1', title: 'Updated' });

    const listing = await service.updateListing('u1', 'l1', { title: 'Updated' });
    expect(listing.title).toBe('Updated');
  });

  it('throws when seller does not own listing', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.listing.findFirst.mockResolvedValue(null);
    await expect(service.updateListing('u1', 'l1', { title: 'X' })).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('lists seller listings', async () => {
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    prisma.listing.findMany.mockResolvedValue([{ id: 'l1' }]);
    const listings = await service.listSellerListings('u1');
    expect(listings).toHaveLength(1);
  });
});
