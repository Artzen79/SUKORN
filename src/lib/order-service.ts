import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { haversineKm } from "@/lib/geo";
import { calcShippingFee, calcCouponDiscount, round2 } from "@/lib/pricing";
import { calcPointsEarned, calcPointsDiscount, maxRedeemablePoints } from "@/lib/points";
import { SETS, setOptions } from "@/lib/sets-data";
import { ALA_CARTE } from "@/lib/alacarte-data";
import type { AlaOptionGroupFull } from "@/lib/alacarte-data";
import type { CartQuoteInput, CreateOrderInput } from "@/lib/validation/order";

const STORE_LAT = Number(process.env.STORE_LAT ?? "13.7563");
const STORE_LNG = Number(process.env.STORE_LNG ?? "100.5018");

/** Every priced option group a given combo-set or à la carte product offers —
 *  the source of truth for surcharges, so a client can only ever add what's
 *  actually on the menu at the price actually on the menu. */
export function optionCatalogFor(productId: string): AlaOptionGroupFull[] {
  const set = SETS.find((s) => s.id === productId);
  if (set) return setOptions(set.category);
  for (const group of ALA_CARTE) {
    const item = group.items.find((i) => i.id === productId);
    if (item) return item.options ?? [];
  }
  return [];
}

/** Prices the option choices sent for one SET line against the real catalog —
 *  unknown group/option ids are silently dropped rather than trusted. */
export function priceSelectedOptions(productId: string, selected: { groupId: string; optionId: string }[] | undefined) {
  const catalog = optionCatalogFor(productId);
  const picked: { productId: string; name: string; price: number; quantity: number }[] = [];
  let total = 0;
  for (const sel of selected ?? []) {
    const opt = catalog.find((g) => g.id === sel.groupId)?.options.find((o) => o.id === sel.optionId);
    if (!opt) continue;
    total += opt.price ?? 0;
    picked.push({ productId: sel.optionId, name: opt.name, price: opt.price ?? 0, quantity: 1 });
  }
  return { total, picked };
}

type ResolvedLine = {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  subtotal: number;
  customIngredients: { productId: string; name: string; price: number; quantity: number }[] | null;
};

async function resolveAddress(userId: string, addressId: string) {
  const address = await prisma.address.findUnique({ where: { id: addressId } });
  if (!address || address.userId !== userId) throw new AppError("ไม่พบที่อยู่จัดส่ง", 404);
  if (address.lat == null || address.lng == null) {
    throw new AppError("ที่อยู่นี้ยังไม่ได้ปักหมุด GPS กรุณาปักหมุดก่อนสั่งซื้อ", 400);
  }
  return address;
}

async function resolveItems(items: CartQuoteInput["items"]) {
  const productIds = new Set<string>();
  for (const item of items) {
    if (item.kind === "SET") productIds.add(item.productId);
    else item.ingredients.forEach((i) => productIds.add(i.productId));
  }

  const products = await prisma.product.findMany({ where: { id: { in: [...productIds] } } });
  const productMap = new Map(products.map((p) => [p.id, p]));

  const requiredStock = new Map<string, number>();
  const addRequired = (productId: string, qty: number) =>
    requiredStock.set(productId, (requiredStock.get(productId) ?? 0) + qty);

  const lines: ResolvedLine[] = [];

  for (const item of items) {
    if (item.kind === "SET") {
      const product = productMap.get(item.productId);
      if (!product || !product.isAvailable || product.type !== "FIXED_SET") {
        throw new AppError("ไม่พบชุดสินค้าที่เลือก หรือสินค้าปิดการขาย", 400);
      }
      // base DB price + whatever chosen options actually cost per the catalog —
      // this is the fix: previously any equipment/fuel/topping surcharge shown
      // in the cart was silently dropped here and only the bare base price billed.
      const { total: optionsTotal, picked } = priceSelectedOptions(item.productId, item.selectedOptions);
      const price = round2(Number(product.price) + optionsTotal);
      addRequired(product.id, item.quantity);
      lines.push({
        productId: product.id,
        productName: product.name,
        price,
        quantity: item.quantity,
        subtotal: round2(price * item.quantity),
        customIngredients: picked.length > 0 ? picked : null,
      });
    } else {
      let unitPrice = 0;
      const snapshot: ResolvedLine["customIngredients"] = [];
      for (const line of item.ingredients) {
        const ingredient = productMap.get(line.productId);
        if (!ingredient || !ingredient.isAvailable || ingredient.type !== "INGREDIENT") {
          throw new AppError("ไม่พบวัตถุดิบที่เลือก หรือสินค้าปิดการขาย", 400);
        }
        const price = Number(ingredient.price);
        unitPrice += price * line.quantity;
        addRequired(ingredient.id, line.quantity * item.quantity);
        snapshot!.push({ productId: ingredient.id, name: ingredient.name, price, quantity: line.quantity });
      }
      lines.push({
        // ponytail: OrderItem.productId is a required FK with no "custom set" placeholder
        // product; storing the first ingredient's id as a representative key, full mix in customIngredients.
        productId: item.ingredients[0].productId,
        productName: "ชุดหมูกระทะสร้างเอง",
        price: round2(unitPrice),
        quantity: item.quantity,
        subtotal: round2(unitPrice * item.quantity),
        customIngredients: snapshot,
      });
    }
  }

  for (const [productId, qty] of requiredStock) {
    const product = productMap.get(productId)!;
    if (product.stock < qty) {
      throw new AppError(`${product.name} สต๊อกไม่พอ (เหลือ ${product.stock})`, 409);
    }
  }

  return { lines, requiredStock };
}

async function resolveCoupon(userId: string, couponCode: string | undefined, subtotal: number) {
  if (!couponCode) return null;

  const coupon = await prisma.coupon.findUnique({ where: { code: couponCode } });
  const now = new Date();
  if (
    !coupon ||
    !coupon.isActive ||
    (coupon.startsAt && coupon.startsAt > now) ||
    (coupon.expiresAt && coupon.expiresAt < now) ||
    (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit)
  ) {
    throw new AppError("คูปองไม่ถูกต้องหรือหมดอายุ", 400);
  }
  if (coupon.minOrderAmount && subtotal < Number(coupon.minOrderAmount)) {
    throw new AppError(`ยอดสั่งซื้อขั้นต่ำ ${coupon.minOrderAmount} บาท จึงใช้คูปองนี้ได้`, 400);
  }

  const alreadyUsed = await prisma.couponUsage.findFirst({ where: { couponId: coupon.id, userId } });
  if (alreadyUsed) throw new AppError("คุณใช้คูปองนี้ไปแล้ว", 400);

  return coupon;
}

export async function buildQuote(userId: string, input: CartQuoteInput) {
  const [address, user] = await Promise.all([
    resolveAddress(userId, input.addressId),
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
  ]);

  const { lines, requiredStock } = await resolveItems(input.items);
  const subtotal = round2(lines.reduce((sum, l) => sum + l.subtotal, 0));

  const distanceKm = round2(haversineKm(STORE_LAT, STORE_LNG, address.lat!, address.lng!));
  const shippingFee = calcShippingFee(distanceKm);

  const coupon = await resolveCoupon(userId, input.couponCode, subtotal);
  const { productDiscount, shippingDiscount } = coupon
    ? calcCouponDiscount(
        {
          discountType: coupon.discountType,
          discountValue: Number(coupon.discountValue),
          maxDiscount: coupon.maxDiscount ? Number(coupon.maxDiscount) : null,
        },
        subtotal,
        shippingFee
      )
    : { productDiscount: 0, shippingDiscount: 0 };

  const afterCoupon = round2(Math.max(0, subtotal - productDiscount) + Math.max(0, shippingFee - shippingDiscount));

  const redeemCap = maxRedeemablePoints(user.points, afterCoupon);
  const pointsToRedeem = Math.min(input.pointsToRedeem ?? 0, redeemCap);
  if ((input.pointsToRedeem ?? 0) > redeemCap) {
    throw new AppError(`แต้มไม่พอ หรือเกินยอดที่ใช้ได้ (ใช้ได้สูงสุด ${redeemCap} แต้ม)`, 400);
  }
  const pointsDiscount = calcPointsDiscount(pointsToRedeem);

  const totalAmount = round2(Math.max(0, afterCoupon - pointsDiscount));
  const pointsEarned = calcPointsEarned(totalAmount);

  return {
    address,
    user,
    lines,
    requiredStock,
    coupon,
    subtotal,
    shippingFee,
    discount: round2(productDiscount + shippingDiscount),
    distanceKm,
    pointsToRedeem,
    pointsDiscount,
    totalAmount,
    pointsEarned,
  };
}

function generateOrderNumber() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `MK${date}${Math.floor(Math.random() * 1e6).toString().padStart(6, "0")}`;
}

export async function createOrder(userId: string, input: CreateOrderInput) {
  const quote = await buildQuote(userId, input);

  return prisma.$transaction(async (tx) => {
    for (const [productId, qty] of quote.requiredStock) {
      const result = await tx.product.updateMany({
        where: { id: productId, stock: { gte: qty } },
        data: { stock: { decrement: qty } },
      });
      if (result.count !== 1) {
        throw new AppError("สต๊อกสินค้าไม่พอระหว่างทำรายการ กรุณาลองใหม่", 409);
      }
    }

    const order = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId,
        addressId: quote.address.id,
        status: "PENDING",
        subtotal: quote.subtotal,
        shippingFee: quote.shippingFee,
        discount: quote.discount,
        pointsUsed: quote.pointsToRedeem,
        pointsEarned: quote.pointsEarned,
        totalAmount: quote.totalAmount,
        distanceKm: quote.distanceKm,
        note: input.note,
        items: {
          create: quote.lines.map((l) => ({
            productId: l.productId,
            productName: l.productName,
            price: l.price,
            quantity: l.quantity,
            subtotal: l.subtotal,
            customIngredients: l.customIngredients ?? undefined,
          })),
        },
      },
    });

    await tx.orderStatusHistory.create({ data: { orderId: order.id, status: "PENDING" } });
    await tx.payment.create({
      data: { orderId: order.id, method: input.paymentMethod, status: "PENDING", amount: quote.totalAmount },
    });

    if (quote.coupon) {
      await tx.couponUsage.create({ data: { couponId: quote.coupon.id, userId, orderId: order.id } });
      await tx.coupon.update({ where: { id: quote.coupon.id }, data: { usedCount: { increment: 1 } } });
    }

    let balance = quote.user.points;
    if (quote.pointsToRedeem > 0) {
      balance -= quote.pointsToRedeem;
      await tx.pointTransaction.create({
        data: {
          userId,
          orderId: order.id,
          type: "REDEEM",
          points: -quote.pointsToRedeem,
          balanceAfter: balance,
          note: "ใช้แต้มเป็นส่วนลด",
        },
      });
    }
    if (quote.pointsEarned > 0) {
      balance += quote.pointsEarned;
      await tx.pointTransaction.create({
        data: {
          userId,
          orderId: order.id,
          type: "EARN",
          points: quote.pointsEarned,
          balanceAfter: balance,
          note: "สะสมแต้มจากการสั่งซื้อ",
        },
      });
    }
    if (balance !== quote.user.points) {
      await tx.user.update({ where: { id: userId }, data: { points: balance } });
    }

    return order;
  });
}
