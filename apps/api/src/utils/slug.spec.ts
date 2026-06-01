import { slugifyShopName } from './slug';

describe('slugifyShopName', () => {
  it('lowercases and hyphenates', () => {
    expect(slugifyShopName('Rare Plants NL')).toBe('rare-plants-nl');
  });

  it('strips leading and trailing hyphens', () => {
    expect(slugifyShopName('  --Shop--  ')).toBe('shop');
  });

  it('truncates to 48 characters', () => {
    const long = 'a'.repeat(60);
    expect(slugifyShopName(long).length).toBeLessThanOrEqual(48);
  });
});
