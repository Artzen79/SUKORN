import { z } from "zod";

const ingredientLineSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive(),
});

const selectedOptionSchema = z.object({
  groupId: z.string().min(1),
  optionId: z.string().min(1),
});

const cartItemSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("SET"),
    productId: z.string().min(1),
    quantity: z.number().int().positive(),
    // client-supplied for convenience only — server re-derives the price from
    // its own option catalog (order-service.ts), never trusts this directly.
    selectedOptions: z.array(selectedOptionSchema).optional(),
  }),
  z.object({
    kind: z.literal("CUSTOM"),
    quantity: z.number().int().positive(),
    ingredients: z.array(ingredientLineSchema).min(1),
  }),
]);

export const cartQuoteSchema = z.object({
  addressId: z.string().min(1),
  items: z.array(cartItemSchema).min(1),
  couponCode: z.string().min(1).optional(),
  pointsToRedeem: z.number().int().min(0).optional(),
});

export const createOrderSchema = cartQuoteSchema.extend({
  paymentMethod: z.enum(["BANK_TRANSFER", "PROMPTPAY"]),
  note: z.string().max(500).optional(),
});

export type CartItemInput = z.infer<typeof cartItemSchema>;
export type CartQuoteInput = z.infer<typeof cartQuoteSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
