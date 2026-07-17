import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      payment: true,
      statusHistory: { orderBy: { changedAt: "asc" } },
      address: true,
      rider: { select: { id: true, name: true, phone: true } },
    },
  });
  if (!order || (order.userId !== session.user.id && session.user.role === "CUSTOMER")) {
    return NextResponse.json({ error: "ไม่พบออเดอร์" }, { status: 404 });
  }

  return NextResponse.json({ order });
}
