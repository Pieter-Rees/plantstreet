import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  const reflector = { getAllAndOverride: jest.fn() };
  const guard = new RolesGuard(reflector as unknown as Reflector);

  const buildContext = (user: { role: UserRole }) =>
    ({
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({ getRequest: () => ({ user }) }),
    }) as ExecutionContext;

  it('allows when no roles required', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);
    expect(guard.canActivate(buildContext({ role: UserRole.buyer }))).toBe(true);
  });

  it('allows matching role', () => {
    reflector.getAllAndOverride.mockReturnValue([UserRole.admin]);
    expect(guard.canActivate(buildContext({ role: UserRole.admin }))).toBe(true);
  });

  it('denies non-matching role', () => {
    reflector.getAllAndOverride.mockReturnValue([UserRole.admin]);
    expect(guard.canActivate(buildContext({ role: UserRole.buyer }))).toBe(false);
  });

  it('denies when roles are required but user is missing', () => {
    reflector.getAllAndOverride.mockReturnValue([UserRole.seller]);
    const context = {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({ getRequest: () => ({ user: undefined }) }),
    } as ExecutionContext;
    expect(guard.canActivate(context)).toBe(false);
  });
});
