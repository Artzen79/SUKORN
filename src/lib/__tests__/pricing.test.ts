import assert from "node:assert";
import { calcShippingFee, calcCouponDiscount, round2 } from "@/lib/pricing";
import { calcPointsEarned, calcPointsDiscount, maxRedeemablePoints } from "@/lib/points";
import { haversineKm } from "@/lib/geo";
import { optionCatalogFor, priceSelectedOptions } from "@/lib/order-service";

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

// --- regression: order-service must actually charge for selected combo-set
// options (equipment/fuel), not silently drop them like it used to ---
{
  const catalog = optionCatalogFor("mookata-s");
  assert.ok(catalog.length > 0, "mookata-s should have an option catalog");

  const { total, picked } = priceSelectedOptions("mookata-s", [
    { groupId: "equipment", optionId: "buy" }, // +590
    { groupId: "fuel", optionId: "gas" }, // +120
  ]);
  assert.strictEqual(total, 710, "equipment(590) + fuel(120) must sum to 710");
  assert.strictEqual(picked.length, 2);

  // unknown/tampered ids must be ignored, never trusted for a price
  const tampered = priceSelectedOptions("mookata-s", [{ groupId: "equipment", optionId: "free-money" }]);
  assert.strictEqual(tampered.total, 0, "unrecognized option id must not add any price");

  // à la carte items go through the same path (size + topping surcharge)
  const drink = priceSelectedOptions("ala-bubble", [
    { groupId: "size", optionId: "large" }, // +15
    { groupId: "topping", optionId: "pearl" }, // +10
  ]);
  assert.strictEqual(drink.total, 25, "large(15) + pearl topping(10) must sum to 25");
}

console.log("pricing/points/geo smoke test passed");
