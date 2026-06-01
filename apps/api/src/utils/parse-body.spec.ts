import { BadRequestException } from '@nestjs/common';
import { registerSchema } from '@plantstreet/shared';
import { parseBody } from './parse-body';

describe('parseBody', () => {
  const schema = registerSchema;

  it('returns parsed data', () => {
    expect(
      parseBody(schema, {
        email: 'a@b.eu',
        password: 'password12',
        displayName: 'Test User',
      }),
    ).toEqual({
      email: 'a@b.eu',
      password: 'password12',
      displayName: 'Test User',
    });
  });

  it('throws BadRequestException with readable message', () => {
    expect(() => parseBody(schema, { email: 'bad', password: 'short', displayName: 'A' })).toThrow(
      BadRequestException,
    );
    try {
      parseBody(schema, { email: 'bad', password: 'short', displayName: 'A' });
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      expect((error as BadRequestException).message.length).toBeGreaterThan(0);
    }
  });
});
