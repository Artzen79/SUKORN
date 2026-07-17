// ponytail: money kept as JS number rounded to 2dp, not Decimal.js — fine at
// this scale; switch to integer-satang or Decimal.js if amounts/precision grow.
export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export const SHIPPING_BASE_FEE = 20;
export const SHIPPING_BASE_KM = 3;
export const SHIPPING_PER_KM = 5;

export function calcShippingFee(distanceKm: number): number {
  if (distanceKm <= SHIPPING_BASE_KM) return SHIPPING_BASE_FEE;
  return SHIPPING_BASE_FEE + Math.ceil(distanceKm - SHIPPING_BASE_KM) * SHIPPING_PER_KM;
}

type CouponLike = {
  discountType: "PERCENTAGE" | "FIXED" | "FREE_SHIPPING";
  discountValue: number;
  maxDiscount?: number | null;
};

export function calcCouponDiscount(
  coupon: CouponLike,
  subtotal: number,
  shippingFee: number
): { productDiscount: number; shippingDiscount: number } {
  switch (coupon.discountType) {
    case "PERCENTAGE": {
      const raw = (subtotal * coupon.discountValue) / 100;
      const capped = coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
      return { productDiscount: Math.min(capped, subtotal), shippingDiscount: 0 };
    }
    case "FIXED":
      return { productDiscount: Math.min(coupon.discountValue, subtotal), shippingDiscount: 0 };
    case "FREE_SHIPPING":
      return { productDiscount: 0, shippingDiscount: shippingFee };
  }
}
