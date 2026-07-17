import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { isSuperAdmin } from "@/lib/roles";

/** All users + their order counts, newest first. Optional ?q= name/email search. */
export async function GET(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const q = new URL(req.url).searchParams.get("q")?.trim();
  const users = await prisma.user.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { phone: { contains: q } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      points: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
    take: 200,
  });

  return NextResponse.json({
    users: users.map((u) => ({ ...u, isSuperAdmin: isSuperAdmin(u.email) })),
  });
}
