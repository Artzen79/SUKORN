"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cart-store";
import { toOrderItems } from "@/lib/cart-mapper";
import { Button } from "@/components/ui/button";
import { formatBaht, cn } from "@/lib/utils";
import { AddressManager } from "@/components/order/AddressManager";

type Quote = {
  subtotal: number;
  shippingFee: number;
  discount: number;
  pointsDiscount: number;
  totalAmount: number;
  pointsEarned: number;
  distanceKm?: number;
};

const PAYMENT_OPTIONS = [
  { id: "PROMPTPAY", title: "PromptPay QR", desc: "สแกนจ่ายทันที ยืนยันอัตโนมัติ" },
  { id: "BANK_TRANSFER", title: "โอนเงิน", desc: "โอนแล้วแนบสลิป รอร้านตรวจสอบ" },
] as const;

export default function CheckoutPage() {
  const router = useRouter();
  const lines = useCartStore((s) => s.lines);
  const clear = useCartStore((s) => s.clear);

  const [needLogin, setNeedLogin] = useState(false);
  const [checkedAuth, setCheckedAuth] = useState(false);
  const [addressId, setAddressId] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [pointsToRedeem, setPointsToRedeem] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<"BANK_TRANSFER" | "PROMPTPAY">("PROMPTPAY");
  const [note, setNote] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/users/me/addresses")
      .then((res) => {
        if (res.status === 401) {
          setNeedLogin(true);
          return null;
        }
        return res.json();
      })
      .catch(() => setNeedLogin(true))
      .finally(() => setCheckedAuth(true));
  }, []);

  useEffect(() => {
    if (!addressId || lines.length === 0) {
      setQuote(null);
      return;
    }
    let cancelled = false;
    setQuoting(true);
    setError("");
    fetch("/api/cart/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        addressId,
        items: toOrderItems(lines),
        couponCode: couponCode || undefined,
        pointsToRedeem: pointsToRedeem || undefined,
      }),
    })
      .then(async (res) => {
        if (cancelled) return;
        const data = await res.json();
        if (!res.ok) {
          setError(typeof data.error === "string" ? data.error : "คำนวณราคาไม่สำเร็จ");
          setQuote(null);
          return;
        }
        setQuote(data);
      })
      .finally(() => !cancelled && setQuoting(false));
    return () => {
      cancelled = true;
    };
  }, [addressId, couponCode, pointsToRedeem, lines]);

  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        addressId,
        items: toOrderItems(lines),
        couponCode: couponCode || undefined,
        pointsToRedeem: pointsToRedeem || undefined,
        paymentMethod,
        note: note || undefined,
      }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(typeof data.error === "string" ? data.error : "สั่งซื้อไม่สำเร็จ");
      return;
    }
    clear();
    router.push(`/orders/${data.order.id}`);
  };

  if (!checkedAuth) return null;

  if (needLogin) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-24 text-center">
        <h1 className="font-display text-2xl text-espresso-950">กรุณาเข้าสู่ระบบ</h1>
        <p className="text-sm text-ink-500">ต้องเข้าสู่ระบบก่อนเพื่อเลือกที่อยู่จัดส่งและชำระเงิน</p>
        <a href="/login?callbackUrl=/checkout">
          <Button>เข้าสู่ระบบ</Button>
        </a>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-24 text-center">
        <h1 className="font-display text-2xl text-espresso-950">ตะกร้าว่าง</h1>
        <a href="/shop">
          <Button>ไปเลือกอาหาร</Button>
        </a>
      </div>
    );
  }

  return (
    <div className="pt-4">
      <div className="mb-8 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-gold-600">Checkout</p>
        <h1 className="mt-1 font-display text-3xl font-normal text-espresso-950">ชำระเงิน</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          {/* cart items */}
          <section className="rounded-2xl border border-gold-500/25 bg-cream-50 p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-600">รายการสั่ง</p>
            <div className="mt-4 space-y-3">
              {lines.map((line) => (
                <div key={line.id} className="flex items-start justify-between border-b border-gold-500/10 pb-3 last:border-b-0">
                  <div className="flex-1">
                    <p className="font-display text-sm font-medium text-espresso-950">
                      {line.kind === "SET" ? line.name : `ชาบู/หมูกระทะ (${line.mode})`}
                    </p>
                    {line.options && line.options.length > 0 && (
                      <p className="mt-1 text-xs font-light text-ink-500">{line.options.join(", ")}</p>
                    )}
                    {line.kind === "CUSTOM" && line.ingredients.length > 0 && (
                      <div className="mt-1 space-y-1">
                        {line.ingredients.map((ing, idx) => (
                          <p key={idx} className="text-xs font-light text-ink-500">
                            {ing.name} × {ing.quantity}
                          </p>
                        ))}
                      </div>
                    )}
                    <p className="mt-1 font-mono text-xs text-gold-600">
                      {line.kind === "SET" ? `฿${line.price.toLocaleString()}` : `฿${line.unitPrice.toLocaleString()}`} × {line.quantity}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-medium text-espresso-950">
                      ฿{(line.kind === "SET" ? line.price * line.quantity : line.unitPrice * line.quantity).toLocaleString()}
                    </p>
                    <p className="text-xs text-ink-500">จำนวน: {line.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* address */}
          <section className="rounded-2xl border border-gold-500/25 bg-cream-50 p-5">
            <AddressManager selectedId={addressId} onSelect={setAddressId} />
          </section>

          {/* coupon + points */}
          <section className="rounded-2xl border border-gold-500/25 bg-cream-50 p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-600">ส่วนลด & แต้ม</p>
            <div className="mt-3 flex gap-3">
              <input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="โค้ดส่วนลด"
                className="flex-1 rounded-xl border border-gold-500/25 bg-cream-100 px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-gold-500"
              />
              <input
                type="number"
                min={0}
                value={pointsToRedeem || ""}
                onChange={(e) => setPointsToRedeem(Number(e.target.value) || 0)}
                placeholder="ใช้แต้ม"
                className="w-28 rounded-xl border border-gold-500/25 bg-cream-100 px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-gold-500"
              />
            </div>
          </section>

          {/* payment method */}
          <section className="rounded-2xl border border-gold-500/25 bg-cream-50 p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-600">วิธีชำระเงิน</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {PAYMENT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentMethod(opt.id)}
                  className={cn(
                    "rounded-2xl border p-4 text-left transition-all",
                    paymentMethod === opt.id ? "border-gold-500 bg-gold-500/10" : "border-gold-500/20 bg-cream-100 hover:border-gold-500/40"
                  )}
                >
                  <span className="text-2xl text-gold-600">{paymentMethod === opt.id ? "◈" : "◇"}</span>
                  <p className="mt-2 font-display font-medium text-espresso-950">{opt.title}</p>
                  <p className="text-xs font-light text-ink-500">{opt.desc}</p>
                </button>
              ))}
            </div>
          </section>

          {/* note */}
          <section className="rounded-2xl border border-gold-500/25 bg-cream-50 p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-600">หมายเหตุถึงร้าน / ไรเดอร์</p>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="เช่น กดกริ่งเบาๆ, ฝากไว้หน้าบ้าน"
              className="mt-2 w-full rounded-xl border border-gold-500/25 bg-cream-100 px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-gold-500"
            />
          </section>
        </div>

        {/* summary */}
        <aside className="h-fit lg:sticky lg:top-20">
          <div className="rounded-2xl border border-gold-500/25 bg-espresso-950 p-6 text-cream-100">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-500">สรุปยอด</p>
            <p className="mt-1 text-sm font-light text-cream-200/60">{lines.length} รายการในตะกร้า</p>

            {error && <p className="mt-3 text-sm text-copper-400">{error}</p>}

            {!addressId && !quoting && !quote && (
              <p className="mt-4 rounded-lg border border-gold-500/20 bg-gold-500/5 p-3 text-sm font-light text-cream-200">
                กรุณาเลือกที่อยู่จัดส่งด้านบน เพื่อคำนวณค่าส่งและดำเนินการสั่งซื้อ
              </p>
            )}

            {quoting && <p className="mt-4 text-sm font-light text-cream-200/60">กำลังคำนวณ…</p>}

            {quote && !quoting && (
              <div className="mt-4 space-y-2 border-t border-gold-500/15 pt-4 font-mono text-sm">
                <div className="flex justify-between text-cream-200/80">
                  <span>ยอดสินค้า</span>
                  <span>{formatBaht(quote.subtotal)}</span>
                </div>
                <div className="flex justify-between text-cream-200/80">
                  <span>ค่าส่ง{quote.distanceKm != null && ` (${quote.distanceKm.toFixed(1)} กม.)`}</span>
                  <span>{formatBaht(quote.shippingFee)}</span>
                </div>
                {quote.discount > 0 && (
                  <div className="flex justify-between text-lime-400">
                    <span>ส่วนลดคูปอง</span>
                    <span>-{formatBaht(quote.discount)}</span>
                  </div>
                )}
                {quote.pointsDiscount > 0 && (
                  <div className="flex justify-between text-lime-400">
                    <span>ใช้แต้ม</span>
                    <span>-{formatBaht(quote.pointsDiscount)}</span>
                  </div>
                )}
                <div className="flex items-baseline justify-between border-t border-gold-500/15 pt-3 text-base">
                  <span className="font-display font-normal text-cream-50">ยอดชำระ</span>
                  <span className="font-mono text-2xl font-medium text-gold-400">{formatBaht(quote.totalAmount)}</span>
                </div>
                <p className="pt-1 text-xs font-light text-cream-200/50">+{quote.pointsEarned} แต้มเมื่อสำเร็จ</p>
              </div>
            )}

            <Button className="mt-5 w-full py-3" disabled={!quote || quoting || submitting} onClick={handleSubmit}>
              {submitting ? "กำลังสั่งซื้อ…" : "ยืนยันสั่งซื้อ"}
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
