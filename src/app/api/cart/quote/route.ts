import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { buildQuote } from "@/lib/order-service";
import { cartQuoteSchema } from "@/lib/validation/order";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = cartQuoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const quote = await buildQuote(session.user.id, parsed.data);
    return NextResponse.json({
      items: quote.lines,
      subtotal: quote.subtotal,
      shippingFee: quote.shippingFee,
      discount: quote.discount,
      distanceKm: quote.distanceKm,
      pointsToRedeem: quote.pointsToRedeem,
      pointsDiscount: quote.pointsDiscount,
      totalAmount: quote.totalAmount,
      pointsEarned: quote.pointsEarned,
    });
  } catch (err) {
    if (err instanceof AppError) return NextResponse.json({ error: err.message }, { status: err.status });
    throw err;
  }
}
