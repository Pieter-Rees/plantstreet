import { describe, expect, it } from 'vitest';
import {
  chatMessageSchema,
  checkoutSchema,
  createListingSchema,
  loginSchema,
  registerSchema,
  scheduleLiveShowSchema,
  sellerApplicationSchema,
} from './schemas';

describe('registerSchema', () => {
  it('accepts valid registration', () => {
    const result = registerSchema.safeParse({
      email: 'buyer@plantstreet.eu',
      password: 'securepass',
      displayName: 'Plant Fan',
    });
    expect(result.success).toBe(true);
  });

  it('rejects short password', () => {
    const result = registerSchema.safeParse({
      email: 'buyer@plantstreet.eu',
      password: 'short',
      displayName: 'Plant Fan',
    });
    expect(result.success).toBe(false);
  });

  it('rejects short display name', () => {
    const result = registerSchema.safeParse({
      email: 'buyer@plantstreet.eu',
      password: 'securepass',
      displayName: 'A',
    });
    expect(result.success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('requires valid email', () => {
    expect(loginSchema.safeParse({ email: 'not-an-email', password: 'x' }).success).toBe(false);
  });

  it('accepts valid login', () => {
    expect(
      loginSchema.safeParse({ email: 'buyer@plantstreet.eu', password: 'secret' }).success,
    ).toBe(true);
  });
});

describe('createListingSchema', () => {
  it('accepts valid listing', () => {
    const result = createListingSchema.safeParse({
      title: 'Monstera Albo',
      priceCents: 15000,
      quantity: 1,
      category: 'plants',
      allowsLocalPickup: true,
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid price', () => {
    const result = createListingSchema.safeParse({
      title: 'Monstera Albo',
      priceCents: 0,
      quantity: 1,
      category: 'plants',
    });
    expect(result.success).toBe(false);
  });
});

describe('checkoutSchema', () => {
  it('accepts local pickup', () => {
    const result = checkoutSchema.safeParse({
      listingId: '550e8400-e29b-41d4-a716-446655440000',
      quantity: 1,
      shippingMethod: 'local_pickup',
    });
    expect(result.success).toBe(true);
  });

  it('accepts shipping with optional address', () => {
    const result = checkoutSchema.safeParse({
      listingId: '550e8400-e29b-41d4-a716-446655440000',
      quantity: 1,
      shippingMethod: 'shipping',
    });
    expect(result.success).toBe(true);
  });
});

describe('scheduleLiveShowSchema', () => {
  it('accepts scheduled show', () => {
    const result = scheduleLiveShowSchema.safeParse({
      title: 'Sunday Sale',
      scheduledAt: new Date().toISOString(),
    });
    expect(result.success).toBe(true);
  });
});

describe('chatMessageSchema', () => {
  it('accepts chat message', () => {
    const result = chatMessageSchema.safeParse({
      liveShowId: '550e8400-e29b-41d4-a716-446655440000',
      body: 'Beautiful plant!',
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty body', () => {
    const result = chatMessageSchema.safeParse({
      liveShowId: '550e8400-e29b-41d4-a716-446655440000',
      body: '',
    });
    expect(result.success).toBe(false);
  });
});

describe('sellerApplicationSchema', () => {
  it('accepts EU seller application', () => {
    const result = sellerApplicationSchema.safeParse({
      shopName: 'Rare Plants NL',
      countryCode: 'NL',
      businessType: 'individual',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid country code', () => {
    const result = sellerApplicationSchema.safeParse({
      shopName: 'Rare Plants NL',
      countryCode: 'NLD',
      businessType: 'individual',
    });
    expect(result.success).toBe(false);
  });
});
