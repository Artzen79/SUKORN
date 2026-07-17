import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

const patchSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  categoryId: z.string().min(1).optional(),
  price: z.number().min(0).optional(),
  unit: z.string().min(1).max(20).optional(),
  type: z.enum(["FIXED_SET", "INGREDIENT"]).optional(),
  description: z.string().max(500).nullable().optional(),
  imageUrl: z.string().max(500).nullable().optional(),
  stock: z.number().int().min(0).optional(),
  isAvailable: z.boolean().optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });

  const product = await prisma.product.update({
    where: { id },
    data: parsed.data,
    include: { category: { select: { id: true, name: true, slug: true } } },
  });

  return NextResponse.json({ product: { ...product, price: Number(product.price) } });
}

/** Products referenced by past orders can't be deleted — hide them instead. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const used = await prisma.orderItem.count({ where: { productId: id } });
  if (used > 0) {
    await prisma.product.update({ where: { id }, data: { isAvailable: false } });
    return NextResponse.json({ hidden: true, reason: "มีออร์เดอร์อ้างอิงอยู่ จึงซ่อนแทนการลบ" });
  }

  await prisma.setItem.deleteMany({ where: { OR: [{ setProductId: id }, { ingredientProductId: id }] } });
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
