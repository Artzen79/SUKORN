import assert from "node:assert";
import { calcShippingFee, calcCouponDiscount, round2 } from "@/lib/pricing";
import { calcPointsEarned, calcPointsDiscount, maxRedeemablePoints } from "@/lib/points";
import { haversineKm } from "@/lib/geo";

// within-base-radius -> flat fee
assert.strictEqual(calcShippingFee(2), 20);
// beyond base -> tiered per km, rounded up
assert.strictEqual(calcShippingFee(5), 20 + 2 * 5);

// percentage coupon capped by maxDiscount
assert.deepStrictEqual(
  calcCouponDiscount({ discountType: "PERCENTAGE", discountValue: 50, maxDiscount: 30 }, 100, 20),
  { productDiscount: 30, shippingDiscount: 0 }
);
// free shipping coupon only discounts shipping
assert.deepStrictEqual(
  calcCouponDiscount({ discountType: "FREE_SHIPPING", discountValue: 0 }, 100, 20),
  { productDiscount: 0, shippingDiscount: 20 }
);

assert.strictEqual(calcPointsEarned(250), 2);
assert.strictEqual(calcPointsDiscount(10), 10);
assert.strictEqual(maxRedeemablePoints(500, 80), 80);
assert.strictEqual(maxRedeemablePoints(30, 80), 30);

// Bangkok -> Chiang Mai roughly 580-600km great-circle
const km = haversineKm(13.7563, 100.5018, 18.7883, 98.9853);
assert.ok(km > 570 && km < 600, `expected ~580km, got ${km}`);

assert.strictEqual(round2(19.005), 19.01);

console.log("pricing/points/geo smoke test passed");
