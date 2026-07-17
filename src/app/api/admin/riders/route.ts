import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const riders = await prisma.user.findMany({
    where: { role: "RIDER" },
    select: { id: true, name: true, phone: true },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ riders });
}
