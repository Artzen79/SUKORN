import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { emitOrderStatus } from "@/lib/socket-server";
import { ORDER_TRANSITIONS } from "@/lib/order-status";

const bodySchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "PREPARING", "DELIVERING", "COMPLETED", "CANCELLED"]),
  note: z.string().max(300).optional(),
  riderId: z.string().min(1).optional(),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const role = session?.user?.role;
  if (!session?.user || (role !== "ADMIN" && role !== "RIDER")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return NextResponse.json({ error: "ไม่พบออเดอร์" }, { status: 404 });

  const riderClaiming =
    role === "RIDER" && order.riderId === null && order.status === "PREPARING" && parsed.data.status === "DELIVERING";
  const riderOwns = role === "RIDER" && order.riderId === session?.user.id;

  if (role === "RIDER") {
    if (!riderClaiming && !riderOwns) {
      return NextResponse.json({ error: "ไม่ใช่ออเดอร์ของคุณ" }, { status: 403 });
    }
    if (riderOwns && !(order.status === "DELIVERING" && parsed.data.status === "COMPLETED")) {
      return NextResponse.json({ error: "ไรเดอร์ปิดงานได้เฉพาะตอนกำลังจัดส่งอยู่" }, { status: 403 });
    }
  }

  const allowed = ORDER_TRANSITIONS[order.status] ?? [];
  if (!allowed.includes(parsed.data.status)) {
    return NextResponse.json(
      { error: `เปลี่ยนสถานะจาก ${order.status} เป็น ${parsed.data.status} ไม่ได้` },
      { status: 400 }
    );
  }

  const nextRiderId = riderClaiming
    ? session!.user.id
    : role === "ADMIN" && parsed.data.riderId
      ? parsed.data.riderId
      : undefined;

  const updated = await prisma.$transaction(async (tx) => {
    const next = await tx.order.update({
      where: { id: order.id },
      data: { status: parsed.data.status, riderId: nextRiderId },
    });
    await tx.orderStatusHistory.create({
      data: { orderId: order.id, status: parsed.data.status, note: parsed.data.note },
    });
    return next;
  });

  emitOrderStatus(order.id, { status: updated.status, changedAt: new Date().toISOString() });

  return NextResponse.json({ order: updated });
}
