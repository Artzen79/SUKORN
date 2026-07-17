/**
 * Make the DB match what the storefront actually sells.
 *
 *   npx tsx scripts/sync-menu.ts
 *
 * Upserts the 6 combo sets + 19 à la carte items as Products using their static
 * ids ("mookata-s", "ala-fries", …) so admin edits (price/name/image/stock) and
 * the storefront share one source of truth. Legacy seeded sets that nothing sells
 * are removed — or hidden when an order still references them.
 */
import { PrismaClient } from "@prisma/client";
import { SETS } from "../src/lib/sets-data";
import { ALA_CARTE } from "../src/lib/alacarte-data";
import { DISH_IMAGES } from "../src/lib/dish-images";
import { ALA_IMAGES } from "../src/lib/ala-images";
import { INGREDIENT_IMAGES } from "../src/lib/ingredient-images";

const prisma = new PrismaClient();

const CATEGORIES = [
  { slug: "set-mookata", name: "เซ็ตหมูกระทะ" },
  { slug: "set-shabu", name: "เซ็ตชาบู" },
  { slug: "ala-snacks", name: "ของกินเล่น" },
  { slug: "ala-drinks", name: "เครื่องดื่ม (à la carte)" },
  { slug: "ala-dessert", name: "ของหวาน" },
];

const ALA_CATEGORY: Record<string, string> = {
  snacks: "ala-snacks",
  drinks: "ala-drinks",
  dessert: "ala-dessert",
};

async function main() {
  // categories
  const catId = new Map<string, string>();
  for (const c of CATEGORIES) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name },
      create: c,
    });
    catId.set(c.slug, row.id);
  }

  const keep = new Set<string>();

  // combo sets — price starts at the range minimum
  for (const s of SETS) {
    keep.add(s.id);
    const data = {
      name: s.name,
      description: `${s.serves} · ${s.tagline}`,
      price: s.priceMin,
      unit: "ชุด",
      imageUrl: s.image ?? DISH_IMAGES[s.id] ?? null,
      type: "FIXED_SET" as const,
      categoryId: catId.get(s.category === "mookata" ? "set-mookata" : "set-shabu")!,
    };
    await prisma.product.upsert({
      where: { id: s.id },
      update: data,
      create: { id: s.id, ...data, stock: 100, isAvailable: true },
    });
  }

  // à la carte
  for (const g of ALA_CARTE) {
    for (const it of g.items) {
      keep.add(it.id);
      const data = {
        name: it.name,
        description: it.note ?? null,
        price: it.price,
        unit: "รายการ",
        imageUrl: it.image ?? ALA_IMAGES[it.id] ?? null,
        type: "FIXED_SET" as const,
        categoryId: catId.get(ALA_CATEGORY[g.id])!,
      };
      await prisma.product.upsert({
        where: { id: it.id },
        update: data,
        create: { id: it.id, ...data, stock: 100, isAvailable: true },
      });
    }
  }

  // ingredient photos — DB rows already exist (seeded), just attach imageUrl so
  // admin's product list (which reads straight from the DB) shows them too
  let ingredientImages = 0;
  for (const [id, imageUrl] of Object.entries(INGREDIENT_IMAGES)) {
    const res = await prisma.product.updateMany({ where: { id, type: "INGREDIENT" }, data: { imageUrl } });
    ingredientImages += res.count;
  }

  // legacy sets the storefront never shows
  const stale = await prisma.product.findMany({
    where: { type: "FIXED_SET", id: { notIn: [...keep] } },
    select: { id: true, name: true },
  });

  let removed = 0;
  let hidden = 0;
  for (const p of stale) {
    const used = await prisma.orderItem.count({ where: { productId: p.id } });
    if (used > 0) {
      await prisma.product.update({ where: { id: p.id }, data: { isAvailable: false } });
      hidden++;
    } else {
      await prisma.setItem.deleteMany({ where: { OR: [{ setProductId: p.id }, { ingredientProductId: p.id }] } });
      await prisma.product.delete({ where: { id: p.id } });
      removed++;
    }
  }

  console.log(`synced ${keep.size} products (${SETS.length} sets + ${keep.size - SETS.length} à la carte)`);
  console.log(`ingredient photos attached: ${ingredientImages}`);
  console.log(`legacy sets: ${removed} deleted, ${hidden} hidden (referenced by orders)`);
}

main().finally(() => prisma.$disconnect());
