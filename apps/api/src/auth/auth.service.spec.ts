import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AuthService', () => {
  let service: AuthService;
  const prisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };
  const jwtService = { sign: jest.fn().mockReturnValue('token-abc') };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();
    service = module.get(AuthService);
  });

  it('registers a new user', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({
      id: 'u1',
      email: 'a@b.eu',
      displayName: 'Test',
      role: 'buyer',
    });
    const result = await service.register({
      email: 'a@b.eu',
      password: 'password12',
      displayName: 'Test',
    });
    expect(result.accessToken).toBe('token-abc');
    expect(result.user.email).toBe('a@b.eu');
  });

  it('throws when email exists', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'existing' });
    await expect(
      service.register({ email: 'a@b.eu', password: 'password12', displayName: 'Test' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws on invalid login', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.login({ email: 'a@b.eu', password: 'wrong' })).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('throws on wrong password', async () => {
    const bcrypt = await import('bcrypt');
    const hash = await bcrypt.hash('password12', 12);
    prisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'a@b.eu',
      passwordHash: hash,
    });
    await expect(service.login({ email: 'a@b.eu', password: 'wrong' })).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('logs in with valid credentials', async () => {
    const bcrypt = await import('bcrypt');
    const hash = await bcrypt.hash('password12', 12);
    prisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'a@b.eu',
      displayName: 'Test',
      role: 'buyer',
      passwordHash: hash,
    });
    const result = await service.login({ email: 'a@b.eu', password: 'password12' });
    expect(result.accessToken).toBe('token-abc');
  });
});
