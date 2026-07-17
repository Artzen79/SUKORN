"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { formatBaht, cn } from "@/lib/utils";
import { ORDER_TRANSITIONS, ORDER_STATUS_LABEL, type OrderStatusValue } from "@/lib/order-status";

type AdminOrder = {
  id: string;
  orderNumber: string;
  status: OrderStatusValue;
  totalAmount: number;
  riderId: string | null;
  user: { name: string | null; phone: string | null };
  payment: { id: string; method: string; status: string; slipImageUrl: string | null } | null;
};

type Rider = { id: string; name: string | null; phone: string | null };

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [riders, setRiders] = useState<Rider[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    fetch("/api/admin/orders")
      .then((res) => res.json())
      .then((data) => setOrders(data.orders ?? []));
  }, []);

  useEffect(() => {
    load();
    fetch("/api/admin/riders")
      .then((res) => res.json())
      .then((data) => setRiders(data.riders ?? []));
  }, [load]);

  const changeStatus = async (orderId: string, status: OrderStatusValue, riderId?: string) => {
    setError("");
    const res = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, riderId }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "เปลี่ยนสถานะไม่สำเร็จ");
      return;
    }
    load();
  };

  const verifyPayment = async (paymentId: string, action: "VERIFY" | "REJECT") => {
    setError("");
    const res = await fetch(`/api/admin/payments/${paymentId}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "ตรวจสอบสลิปไม่สำเร็จ");
      return;
    }
    load();
  };

  return (
    <div className="space-y-4">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-gold-600">Orders</p>
        <h1 className="mt-1 font-display text-3xl font-normal text-espresso-950">จัดการออเดอร์</h1>
      </div>
      {error && <p className="text-sm text-copper-500">{error}</p>}

      <div className="overflow-x-auto rounded-2xl border border-gold-500/20 bg-cream-50">
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead>
            <tr className="border-b border-gold-500/20 font-mono text-[10px] uppercase tracking-widest text-gold-600">
              <th className="px-4 py-3 font-normal">เลขออเดอร์</th>
              <th className="px-4 py-3 font-normal">ลูกค้า</th>
              <th className="px-4 py-3 text-right font-normal">ยอดรวม</th>
              <th className="px-4 py-3 font-normal">ชำระเงิน</th>
              <th className="px-4 py-3 font-normal">สถานะ</th>
              <th className="px-4 py-3 font-normal">ไรเดอร์</th>
              <th className="px-4 py-3 font-normal">การจัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold-500/10">
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="px-4 py-3">
                  <Link href={`/orders/${order.id}`} className="font-medium text-gold-600 hover:text-gold-500">
                    {order.orderNumber}
                  </Link>
                </td>
                <td className="px-4 py-3 text-ink-500">
                  {order.user.name}
                  <br />
                  <span className="font-mono text-xs">{order.user.phone}</span>
                </td>
                <td className="px-4 py-3 text-right font-mono text-gold-600">{formatBaht(order.totalAmount)}</td>
                <td className="px-4 py-3">
                  <p className="text-espresso-950">
                    {order.payment?.method === "PROMPTPAY" ? "PromptPay" : "โอนเงิน"} —{" "}
                    <span
                      className={cn(
                        order.payment?.status === "VERIFIED" && "text-lime-600",
                        order.payment?.status === "REJECTED" && "text-copper-500",
                        order.payment?.status === "PENDING" && "text-gold-600"
                      )}
                    >
                      {order.payment?.status === "VERIFIED" ? "ยืนยันแล้ว" : order.payment?.status === "REJECTED" ? "ปฏิเสธ" : "รอตรวจสอบ"}
                    </span>
                  </p>
                  {order.payment?.slipImageUrl && (
                    <div className="mt-1 flex items-center gap-2">
                      <a href={order.payment.slipImageUrl} target="_blank" rel="noreferrer" className="text-xs text-gold-600 underline hover:text-gold-500">
                        ดูสลิป
                      </a>
                      {order.payment.status === "PENDING" && (
                        <>
                          <button onClick={() => verifyPayment(order.payment!.id, "VERIFY")} className="rounded-full border border-lime-500/40 px-2 py-0.5 text-[10px] text-lime-600 hover:bg-lime-500/10">
                            ยืนยัน
                          </button>
                          <button onClick={() => verifyPayment(order.payment!.id, "REJECT")} className="rounded-full border border-copper-500/40 px-2 py-0.5 text-[10px] text-copper-500 hover:bg-copper-500/10">
                            ปฏิเสธ
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-espresso-950">{ORDER_STATUS_LABEL[order.status]}</td>
                <td className="px-4 py-3">
                  {order.status === "PREPARING" && !order.riderId ? (
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        if (e.target.value) {
                          changeStatus(order.id, "PREPARING", e.target.value);
                        }
                      }}
                      className="rounded-lg border border-gold-500/30 bg-cream-100 px-2 py-1 text-xs"
                    >
                      <option value="" disabled>
                        มอบหมายไรเดอร์
                      </option>
                      {riders.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-ink-500">{riders.find((r) => r.id === order.riderId)?.name ?? "-"}</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="space-y-2">
                    <p className="text-xs font-light text-ink-500">ปัจจุบัน: <span className="font-medium text-espresso-950">{ORDER_STATUS_LABEL[order.status]}</span></p>
                    <div className="flex flex-wrap gap-1.5">
                      {ORDER_TRANSITIONS[order.status].map((next) => (
                        <button
                          key={next}
                          onClick={() => changeStatus(order.id, next)}
                          className={cn(
                            "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                            next === "CANCELLED"
                              ? "border border-copper-500/40 text-copper-600 hover:bg-copper-500/10"
                              : "border border-gold-500/40 text-gold-700 hover:bg-gold-500/10"
                          )}
                        >
                          → {ORDER_STATUS_LABEL[next]}
                        </button>
                      ))}
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
