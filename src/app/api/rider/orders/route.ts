import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "RIDER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [mine, claimable] = await Promise.all([
    prisma.order.findMany({
      where: { riderId: session.user.id, status: { in: ["DELIVERING"] } },
      orderBy: { createdAt: "asc" },
      include: { items: true, address: true },
    }),
    prisma.order.findMany({
      where: { riderId: null, status: "PREPARING" },
      orderBy: { createdAt: "asc" },
      include: { items: true, address: true },
    }),
  ]);

  return NextResponse.json({ mine, claimable });
}
