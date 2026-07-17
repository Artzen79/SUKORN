import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "ต้องเข้าสู่ระบบ" }, { status: 401 });
  }

  const { id } = await params;
  const { reason } = await req.json();

  if (!reason || typeof reason !== "string") {
    return NextResponse.json({ error: "ต้องระบุเหตุผล" }, { status: 400 });
  }

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!order) {
      return NextResponse.json({ error: "ไม่พบออเดอร์" }, { status: 404 });
    }

    // Check ownership
    if (order.userId !== session.user.id) {
      return NextResponse.json({ error: "ไม่มีสิทธิ์ยกเลิกออเดอร์นี้" }, { status: 403 });
    }

    // Check if order can be cancelled
    if (!["PENDING", "CONFIRMED"].includes(order.status)) {
      return NextResponse.json({ error: `ไม่สามารถยกเลิกออเดอร์ในสถานะ ${order.status}` }, { status: 400 });
    }

    // Update order status to CANCELLED
    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        status: "CANCELLED",
      },
    });

    // Record status history
    await prisma.orderStatusHistory.create({
      data: {
        orderId: id,
        status: "CANCELLED",
        note: reason,
        changedAt: new Date(),
      },
    });

    return NextResponse.json({ order: updatedOrder });
  } catch (error) {
    console.error("[cancel-order]", error);
    return NextResponse.json({ error: "เกิดข้อผิดพลาด" }, { status: 500 });
  }
}
