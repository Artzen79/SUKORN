import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

const productSchema = z.object({
  name: z.string().min(1).max(120),
  categoryId: z.string().min(1),
  price: z.number().min(0),
  unit: z.string().min(1).max(20),
  type: z.enum(["FIXED_SET", "INGREDIENT"]),
  description: z.string().max(500).optional().nullable(),
  imageUrl: z.string().max(500).optional().nullable(),
  stock: z.number().int().min(0).default(0),
  isAvailable: z.boolean().default(true),
});

/** All products + categories (for the admin menu manager). */
export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      orderBy: [{ type: "asc" }, { name: "asc" }],
      include: { category: { select: { id: true, name: true, slug: true } } },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, slug: true } }),
  ]);

  return NextResponse.json({
    products: products.map((p) => ({ ...p, price: Number(p.price) })),
    categories,
  });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = productSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });

  const product = await prisma.product.create({
    data: { ...parsed.data, description: parsed.data.description || null, imageUrl: parsed.data.imageUrl || null },
    include: { category: { select: { id: true, name: true, slug: true } } },
  });

  return NextResponse.json({ product: { ...product, price: Number(product.price) } }, { status: 201 });
}
