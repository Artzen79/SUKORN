"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatBaht, cn } from "@/lib/utils";
import { ORDER_STATUS_LABEL, type OrderStatusValue } from "@/lib/order-status";

type OrderRow = {
  id: string;
  orderNumber: string;
  status: OrderStatusValue;
  totalAmount: number;
  createdAt: string;
  items: { productName: string; quantity: number }[];
  payment: { method: string; status: string } | null;
};

export default function OrdersListPage() {
  const [orders, setOrders] = useState<OrderRow[] | null>(null);
  const [needLogin, setNeedLogin] = useState(false);

  useEffect(() => {
    fetch("/api/orders")
      .then((res) => {
        if (res.status === 401) {
          setNeedLogin(true);
          return null;
        }
        return res.json();
      })
      .then((data) => data && setOrders(data.orders ?? []))
      .catch(() => setNeedLogin(true));
  }, []);

  if (needLogin) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-24 text-center">
        <h1 className="font-display text-2xl text-espresso-950">กรุณาเข้าสู่ระบบ</h1>
        <a href="/login?callbackUrl=/orders" className="inline-block rounded-full bg-espresso-950 px-6 py-2 text-sm font-medium text-gold-300">
          เข้าสู่ระบบ
        </a>
      </div>
    );
  }

  return (
    <div className="pt-4">
      <div className="mb-8 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-gold-600">Order History</p>
        <h1 className="mt-1 font-display text-3xl font-normal text-espresso-950">ออเดอร์ของฉัน</h1>
      </div>

      {orders == null && <p className="text-center font-light text-ink-500">กำลังโหลด…</p>}
      {orders?.length === 0 && (
        <div className="space-y-4 py-16 text-center">
          <p className="font-light text-ink-500">ยังไม่มีออเดอร์</p>
          <Link href="/shop" className="inline-block rounded-full bg-espresso-950 px-6 py-2 text-sm font-medium text-gold-300">
            ไปเลือกอาหาร
          </Link>
        </div>
      )}

      <div className="mx-auto max-w-2xl space-y-3">
        {orders?.map((o) => (
          <Link
            key={o.id}
            href={`/orders/${o.id}`}
            className="flex items-center justify-between gap-4 rounded-2xl border border-gold-500/20 bg-cream-50 p-4 transition-colors hover:border-gold-500/50"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-display font-medium text-espresso-950">#{o.orderNumber}</p>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 font-mono text-[10px] uppercase",
                    o.status === "COMPLETED" && "bg-lime-400/20 text-lime-600",
                    o.status === "CANCELLED" && "bg-copper-500/15 text-copper-500",
                    !["COMPLETED", "CANCELLED"].includes(o.status) && "bg-gold-500/15 text-gold-600"
                  )}
                >
                  {ORDER_STATUS_LABEL[o.status]}
                </span>
              </div>
              <p className="mt-0.5 truncate text-sm font-light text-ink-500">
                {o.items.map((i) => `${i.productName} ×${i.quantity}`).join(" · ")}
              </p>
              <p className="mt-0.5 font-mono text-xs text-ink-500">{new Date(o.createdAt).toLocaleString("th-TH")}</p>
            </div>
            <span className="shrink-0 font-mono text-lg font-medium text-gold-600">{formatBaht(o.totalAmount)}</span>
          </Link>
        ))}
      </div>

      {orders != null && orders.length > 0 && (
        <div className="flex justify-center pb-8 pt-8">
          <Link
            href="/shop"
            className="rounded-full border border-gold-500/40 px-5 py-2 text-sm font-medium text-espresso-950 transition-colors hover:bg-gold-500/10"
          >
            ← กลับไปเลือกเมนู
          </Link>
        </div>
      )}
    </div>
  );
}
