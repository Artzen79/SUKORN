import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MAX_SIZE = 5 * 1024 * 1024;
const LOCAL_SLIP_DIR = path.join(process.cwd(), ".uploads", "slips");

const EXT_FROM_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const MIME_FROM_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export async function GET(req: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { orderId } = await params;
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || (order.userId !== session.user.id && session.user.role !== "ADMIN")) {
    return NextResponse.json({ error: "ไม่พบออเดอร์" }, { status: 404 });
  }

  const fileParam = new URL(req.url).searchParams.get("file");
  const safeName = fileParam ? path.basename(fileParam) : "";
  if (!safeName || !safeName.startsWith(`${order.id}-`)) {
    return NextResponse.json({ error: "ไม่พบไฟล์สลิป" }, { status: 404 });
  }

  const buf = await readFile(path.join(LOCAL_SLIP_DIR, safeName)).catch(() => null);
  if (!buf) return NextResponse.json({ error: "ไม่พบไฟล์สลิป" }, { status: 404 });

  const ext = path.extname(safeName).toLowerCase();
  return new NextResponse(buf, {
    headers: { "Content-Type": MIME_FROM_EXT[ext] ?? "application/octet-stream" },
  });
}

export async function POST(req: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { orderId } = await params;
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { payment: true } });
  if (!order || order.userId !== session.user.id) {
    return NextResponse.json({ error: "ไม่พบออเดอร์" }, { status: 404 });
  }
  if (!order.payment || order.payment.method !== "BANK_TRANSFER") {
    return NextResponse.json({ error: "ออเดอร์นี้ไม่ต้องแนบสลิป" }, { status: 400 });
  }

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("slip");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "ไม่พบไฟล์สลิป" }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "รองรับเฉพาะไฟล์รูปภาพ" }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "ไฟล์ต้องไม่เกิน 5MB" }, { status: 400 });
  }

  let slipImageUrl: string;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`slips/${order.id}-${Date.now()}-${file.name}`, file, {
      access: "public",
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    slipImageUrl = blob.url;
  } else {
    const ext = EXT_FROM_MIME[file.type] ?? path.extname(file.name).toLowerCase() ?? ".jpg";
    const filename = `${order.id}-${Date.now()}${ext || ".jpg"}`;
    await mkdir(LOCAL_SLIP_DIR, { recursive: true });
    await writeFile(path.join(LOCAL_SLIP_DIR, filename), Buffer.from(await file.arrayBuffer()));
    slipImageUrl = `/api/payments/${order.id}/slip?file=${encodeURIComponent(filename)}`;
  }

  const payment = await prisma.payment.update({
    where: { orderId: order.id },
    data: { slipImageUrl, status: "PENDING" },
  });

  return NextResponse.json({ payment });
}
