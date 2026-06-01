import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  displayName: z.string().min(2).max(64),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const createListingSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().max(5000).optional(),
  priceCents: z.number().int().positive(),
  quantity: z.number().int().positive(),
  category: z.string().min(1),
  allowsLocalPickup: z.boolean().default(false),
  shippingPriceCents: z.number().int().nonnegative().optional(),
});

export const scheduleLiveShowSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().max(2000).optional(),
  scheduledAt: z.string().datetime(),
});

export const checkoutSchema = z.object({
  listingId: z.string().uuid(),
  quantity: z.number().int().positive(),
  liveShowId: z.string().uuid().optional(),
  shippingMethod: z.enum(['shipping', 'local_pickup']),
  addressId: z.string().uuid().optional(),
});

export const chatMessageSchema = z.object({
  liveShowId: z.string().uuid(),
  body: z.string().min(1).max(500),
});

export const sellerApplicationSchema = z.object({
  shopName: z.string().min(2).max(80),
  countryCode: z.string().length(2),
  businessType: z.enum(['individual', 'company']),
  description: z.string().max(2000).optional(),
});

export const startLiveAuctionSchema = z.object({
  listingId: z.string().uuid(),
  startPriceCents: z.number().int().positive(),
  bidIncrementCents: z.number().int().positive().default(100),
  buyNowPriceCents: z.number().int().positive().optional(),
});

export const placeLiveBidSchema = z.object({
  amountCents: z.number().int().positive(),
});

export const confirmDevPaymentSchema = z.object({
  orderId: z.string().uuid(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateListingInput = z.infer<typeof createListingSchema>;
export type ScheduleLiveShowInput = z.infer<typeof scheduleLiveShowSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
export type SellerApplicationInput = z.infer<typeof sellerApplicationSchema>;
export type StartLiveAuctionInput = z.infer<typeof startLiveAuctionSchema>;
export type PlaceLiveBidInput = z.infer<typeof placeLiveBidSchema>;
export type ConfirmDevPaymentInput = z.infer<typeof confirmDevPaymentSchema>;
