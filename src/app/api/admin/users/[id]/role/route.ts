import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isSuperAdmin, ROLES } from "@/lib/roles";

/**
 * Change a user's role.
 * - Any admin may set CUSTOMER / RIDER.
 * - Granting or revoking ADMIN is super-admin only.
 * - The super admin's own role can never be changed.
 */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as { role?: string };
  const role = ROLES.find((r) => r === body.role) as Role | undefined;
  if (!role) return NextResponse.json({ error: "role ไม่ถูกต้อง" }, { status: 400 });

  const target = await prisma.user.findUnique({ where: { id }, select: { email: true, role: true } });
  if (!target) return NextResponse.json({ error: "ไม่พบผู้ใช้" }, { status: 404 });

  if (isSuperAdmin(target.email)) {
    return NextResponse.json({ error: "เปลี่ยนสิทธิ์ super admin ไม่ได้" }, { status: 403 });
  }

  const touchesAdmin = role === "ADMIN" || target.role === "ADMIN";
  if (touchesAdmin && !isSuperAdmin(session.user.email)) {
    return NextResponse.json({ error: "เฉพาะ super admin เท่านั้นที่ให้/ถอนสิทธิ์แอดมินได้" }, { status: 403 });
  }

  const user = await prisma.user.update({
    where: { id },
    data: { role },
    select: { id: true, name: true, email: true, role: true },
  });

  return NextResponse.json({ user });
}
