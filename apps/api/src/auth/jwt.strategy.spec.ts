import { UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtStrategy } from './jwt.strategy';
import { PrismaService } from '../prisma/prisma.service';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  const prisma = { user: { findUnique: jest.fn() } };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [JwtStrategy, { provide: PrismaService, useValue: prisma }],
    }).compile();
    strategy = module.get(JwtStrategy);
  });

  it('returns user for valid payload', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'u1', email: 'a@b.eu' });
    const user = await strategy.validate({ sub: 'u1', email: 'a@b.eu', role: 'buyer' });
    expect(user.id).toBe('u1');
  });

  it('throws when user not found', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(
      strategy.validate({ sub: 'missing', email: 'a@b.eu', role: 'buyer' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
