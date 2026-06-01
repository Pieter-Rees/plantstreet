import { Test, TestingModule } from '@nestjs/testing';
import { UserRole } from '@prisma/client';
import { SellersController } from './sellers.controller';
import { SellersService } from './sellers.service';

describe('SellersController', () => {
  let controller: SellersController;
  const sellersService = {
    apply: jest.fn(),
    getMySellerProfile: jest.fn(),
    updateStoreSettings: jest.fn(),
    createConnectOnboardingLink: jest.fn(),
    followSeller: jest.fn(),
    getSellerBySlug: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SellersController],
      providers: [{ provide: SellersService, useValue: sellersService }],
    }).compile();
    controller = module.get(SellersController);
  });

  it('delegates seller endpoints', async () => {
    const user = { id: 'u1', role: UserRole.buyer } as never;
    sellersService.apply.mockResolvedValue({ id: 'app-1' });
    sellersService.getMySellerProfile.mockResolvedValue({ id: 'sp1' });
    sellersService.updateStoreSettings.mockResolvedValue({ id: 'sp1' });
    sellersService.createConnectOnboardingLink.mockResolvedValue({ url: 'https://stripe.test' });
    sellersService.followSeller.mockResolvedValue({ followerId: 'u1' });
    sellersService.getSellerBySlug.mockResolvedValue({ slug: 'plants-nl' });

    await controller.apply(user, {
      shopName: 'Plants NL',
      countryCode: 'NL',
      businessType: 'individual',
    });
    await controller.getMyProfile({ id: 'u1', role: UserRole.seller } as never);
    await controller.updateSettings({ id: 'u1', role: UserRole.seller } as never, {
      vacationMode: true,
    });
    await controller.stripeOnboard({ id: 'u1', role: UserRole.seller } as never);
    await controller.follow(user, 'sp1');
    await controller.getBySlug('plants-nl');

    expect(sellersService.getSellerBySlug).toHaveBeenCalledWith('plants-nl');
  });
});
