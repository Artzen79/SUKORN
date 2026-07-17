import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { emitOrderStatus } from "@/lib/socket-server";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "ต้องเข้าสู่ระบบ" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const order = await prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      return NextResponse.json({ error: "ไม่พบออเดอร์" }, { status: 404 });
    }

    // Check ownership
    if (order.userId !== session.user.id) {
      return NextResponse.json({ error: "ไม่มีสิทธิ์จัดการออเดอร์นี้" }, { status: 403 });
    }

    // Only allow completing if currently delivering
    if (order.status !== "DELIVERING") {
      return NextResponse.json({ error: "ยืนยันรับสินค้าได้เฉพาะตอนออเดอร์กำลังจัดส่งเท่านั้น" }, { status: 400 });
    }

    // Update order status to COMPLETED
    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        status: "COMPLETED",
      },
    });

    // Record status history
    await prisma.orderStatusHistory.create({
      data: {
        orderId: id,
        status: "COMPLETED",
        note: "ลูกค้ากดยืนยันได้รับสินค้าเรียบร้อยแล้ว",
        changedAt: new Date(),
      },
    });

    // Emit socket event
    emitOrderStatus(order.id, { status: "COMPLETED", changedAt: new Date().toISOString() });

    return NextResponse.json({ order: updatedOrder });
  } catch (error) {
    console.error("[complete-order]", error);
    return NextResponse.json({ error: "เกิดข้อผิดพลาด" }, { status: 500 });
  }
}
