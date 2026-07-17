import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { INGREDIENT_IMAGES } from "@/lib/ingredient-images";

// One-shot fix for a production DB that got the combo-set sync (scripts/sync-menu.ts)
// but never ran prisma/seed.ts, so it has FIXED_SET/à la carte products but zero
// INGREDIENT rows. Runs server-side so it uses Vercel's own DATABASE_URL — no
// credentials change hands. Safe to call more than once (all upserts).
const CATEGORIES = [
  { name: "เนื้อสัตว์", slug: "meat" },
  { name: "อาหารทะเล", slug: "seafood" },
  { name: "ผักและเห็ด", slug: "vegetable" },
  { name: "เส้นและลูกชิ้น", slug: "noodle-ball" },
  { name: "น้ำจิ้มและเครื่องปรุง", slug: "sauce" },
  { name: "น้ำซุปชาบู", slug: "soup" },
  { name: "เครื่องดื่ม", slug: "drink" },
];

const INGREDIENTS: { name: string; price: number; unit: string; slug: string }[] = [
  ...["หมูสามชั้น", "หมูคอหมัก", "เนื้อวัวสไลซ์", "เนื้อสันคอวากิว", "อกไก่หมัก", "ตับหมู", "ไส้กรอกอีสาน", "กุนเชียง", "หมูยอ", "เบคอนหมู"].map((name, i) => ({
    name,
    price: [45, 50, 65, 120, 40, 35, 40, 45, 35, 55][i],
    unit: "100 กรัม",
    slug: "meat",
  })),
  ...["กุ้งสด", "ปลาหมึกสด", "หอยเชลล์", "หอยแมลงภู่", "ปลาเก๋าเนื้อ", "ปูอัด", "หอยลาย", "ลูกชิ้นกุ้ง"].map((name, i) => ({
    name,
    price: [70, 60, 85, 45, 90, 30, 50, 40][i],
    unit: "100 กรัม",
    slug: "seafood",
  })),
  ...["ผักรวม", "กะหล่ำปลี", "ผักบุ้ง", "ข้าวโพดหวาน", "เห็ดหอมสด", "เห็ดเข็มทอง", "เห็ดนางฟ้า", "แครอท", "ต้นหอมผักชี", "ข้าวโพดอ่อน", "เต้าหู้ไข่", "เต้าหู้ขาว"].map((name, i) => ({
    name,
    price: [25, 20, 20, 20, 30, 25, 25, 15, 10, 20, 20, 15][i],
    unit: "ชุด",
    slug: "vegetable",
  })),
  ...["วุ้นเส้น", "บะหมี่เหลือง", "เกี๊ยวซ่า", "ลูกชิ้นหมู", "ลูกชิ้นปลา", "ลูกชิ้นเนื้อ", "ไข่นกกระทา", "ไข่ไก่"].map((name, i) => ({
    name,
    price: [15, 15, 30, 30, 30, 35, 20, 10][i],
    unit: name === "ไข่ไก่" || name === "ไข่นกกระทา" ? "ฟอง" : "ห่อ",
    slug: "noodle-ball",
  })),
  ...["น้ำจิ้มสุกี้", "น้ำจิ้มซีฟู้ด", "น้ำจิ้มแจ่ว", "น้ำมันหมูเจียว", "ซอสเกาหลี"].map((name, i) => ({
    name,
    price: [15, 15, 15, 10, 20][i],
    unit: "ถ้วย",
    slug: "sauce",
  })),
  ...["น้ำซุปกระดูกหมู", "น้ำซุปเห็ดรวม", "น้ำซุปต้มยำ", "น้ำซุปมาลา", "น้ำซุปสาหร่ายคอมบุ"].map((name, i) => ({
    name,
    price: [30, 30, 35, 40, 30][i],
    unit: "หม้อ",
    slug: "soup",
  })),
  ...["น้ำเปล่า", "โค้ก", "ชาเย็น", "น้ำแข็งเปล่า", "โซดา"].map((name, i) => ({
    name,
    price: [10, 20, 25, 10, 15][i],
    unit: "แก้ว/ขวด",
    slug: "drink",
  })),
];

export async function POST() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const catId = new Map<string, string>();
  for (const c of CATEGORIES) {
    const row = await prisma.category.upsert({ where: { slug: c.slug }, update: { name: c.name }, create: c });
    catId.set(c.slug, row.id);
  }

  let created = 0;
  for (const ing of INGREDIENTS) {
    await prisma.product.upsert({
      where: { id: ing.name },
      update: { price: ing.price, isAvailable: true },
      create: {
        id: ing.name,
        name: ing.name,
        price: ing.price,
        unit: ing.unit,
        type: "INGREDIENT",
        stock: 300,
        categoryId: catId.get(ing.slug)!,
        imageUrl: INGREDIENT_IMAGES[ing.name] ?? null,
      },
    });
    created++;
  }

  return NextResponse.json({ ok: true, categories: CATEGORIES.length, ingredients: created });
}
