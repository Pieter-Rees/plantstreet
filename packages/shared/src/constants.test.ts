import { describe, expect, it } from 'vitest';
import { DEFAULT_CURRENCY, EU_COUNTRY_CODES, PLATFORM_FEE_BPS } from './constants';

describe('constants', () => {
  it('uses EUR as default currency', () => {
    expect(DEFAULT_CURRENCY).toBe('EUR');
  });

  it('includes Netherlands in EU countries', () => {
    expect(EU_COUNTRY_CODES).toContain('NL');
  });

  it('defines platform fee in basis points', () => {
    expect(PLATFORM_FEE_BPS).toBe(690);
  });
});
