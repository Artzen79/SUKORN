import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type"); // "FIXED_SET" | "INGREDIENT"
  const categoryId = searchParams.get("categoryId") ?? undefined;

  const products = await prisma.product.findMany({
    where: {
      isAvailable: true,
      type: type === "FIXED_SET" || type === "INGREDIENT" ? type : undefined,
      categoryId,
    },
    include: { category: true },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ products });
}
