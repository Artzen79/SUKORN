import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

const bodySchema = z.object({ action: z.enum(["VERIFY", "REJECT"]) });

/** Admin approves/rejects a bank-transfer slip. Doesn't touch order status —
 *  the admin confirms the order separately once payment looks right. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const parsed = bodySchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });

  const payment = await prisma.payment.findUnique({ where: { id } });
  if (!payment) return NextResponse.json({ error: "ไม่พบรายการชำระเงิน" }, { status: 404 });

  const updated = await prisma.payment.update({
    where: { id },
    data: {
      status: parsed.data.action === "VERIFY" ? "VERIFIED" : "REJECTED",
      verifiedBy: session.user.id,
      verifiedAt: new Date(),
    },
  });

  return NextResponse.json({ payment: updated });
}
