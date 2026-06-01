import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  const authService = { register: jest.fn(), login: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    }).compile();
    controller = module.get(AuthController);
  });

  it('registers user', async () => {
    authService.register.mockResolvedValue({ accessToken: 't' });
    const result = await controller.register({
      email: 'a@b.eu',
      password: 'password12',
      displayName: 'Test',
    });
    expect(result.accessToken).toBe('t');
  });

  it('logs in user', async () => {
    authService.login.mockResolvedValue({ accessToken: 't' });
    const result = await controller.login({ email: 'a@b.eu', password: 'secret' });
    expect(result.accessToken).toBe('t');
  });
});
