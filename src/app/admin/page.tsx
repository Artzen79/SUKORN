"use client";

import { useEffect, useState } from "react";
import { formatBaht } from "@/lib/utils";
import { ROLE_LABEL, type RoleName } from "@/lib/roles";

type Stats = {
  revenue: { today: number; last7: number; allTime: number };
  counts: { orders: number; products: number; users: number; pendingPayments: number };
  usersByRole: { role: RoleName; count: number }[];
  ordersByStatus: { status: string; count: number }[];
  series: { day: string; revenue: number; orders: number }[];
  topProducts: { name: string; quantity: number; revenue: number }[];
};

const STATUS_LABEL: Record<string, string> = {
  PENDING: "รอยืนยัน",
  CONFIRMED: "ยืนยันแล้ว",
  PREPARING: "กำลังเตรียม",
  DELIVERING: "กำลังส่ง",
  COMPLETED: "สำเร็จ",
  CANCELLED: "ยกเลิก",
};

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-gold-500/20 bg-cream-50 p-5">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold-600">{label}</p>
      <p className="mt-2 font-display text-2xl font-medium text-espresso-950">{value}</p>
      {sub && <p className="mt-0.5 text-xs font-light text-ink-500">{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const [s, setS] = useState<Stats | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("โหลดสถิติไม่สำเร็จ"))))
      .then(setS)
      .catch((e) => setErr(e.message));
  }, []);

  if (err) return <p className="text-copper-500">{err}</p>;
  if (!s) return <p className="font-light text-ink-500">กำลังโหลด…</p>;

  const maxRevenue = Math.max(1, ...s.series.map((d) => d.revenue));
  const maxStatus = Math.max(1, ...s.ordersByStatus.map((d) => d.count));

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-gold-600">Dashboard</p>
        <h1 className="mt-1 font-display text-3xl font-normal text-espresso-950">ภาพรวมร้าน</h1>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tile label="รายได้วันนี้" value={formatBaht(s.revenue.today)} />
        <Tile label="รายได้ 7 วัน" value={formatBaht(s.revenue.last7)} />
        <Tile label="ออร์เดอร์ทั้งหมด" value={s.counts.orders.toLocaleString()} sub={`รวม ${formatBaht(s.revenue.allTime)}`} />
        <Tile
          label="รอตรวจสลิป"
          value={s.counts.pendingPayments.toLocaleString()}
          sub={s.counts.pendingPayments > 0 ? "ต้องดำเนินการ" : "เคลียร์หมดแล้ว"}
        />
      </div>

      {/* revenue — single series, one axis */}
      <section className="rounded-2xl border border-gold-500/20 bg-cream-50 p-6">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-xl font-medium text-espresso-950">รายได้ 14 วันล่าสุด</h2>
          <span className="font-mono text-[11px] uppercase tracking-widest text-gold-600">฿ / วัน</span>
        </div>
        <div className="mt-6 flex h-48 items-end gap-1.5">
          {s.series.map((d) => (
            <div key={d.day} className="group flex flex-1 flex-col items-center justify-end gap-2">
              <span className="font-mono text-[10px] text-espresso-950 opacity-0 transition-opacity group-hover:opacity-100">
                {d.revenue > 0 ? Math.round(d.revenue).toLocaleString() : ""}
              </span>
              <div
                title={`${d.day} · ${formatBaht(d.revenue)} · ${d.orders} ออร์เดอร์`}
                className="w-full rounded-t bg-gold-500 transition-colors hover:bg-gold-400"
                style={{ height: `${Math.max(2, (d.revenue / maxRevenue) * 100)}%` }}
              />
              <span className="font-mono text-[9px] text-ink-500">{d.day.slice(8)}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* status mix — labeled bars, never colour alone */}
        <section className="rounded-2xl border border-gold-500/20 bg-cream-50 p-6">
          <h2 className="font-display text-xl font-medium text-espresso-950">ออร์เดอร์ตามสถานะ</h2>
          <ul className="mt-4 space-y-3">
            {s.ordersByStatus.map((d) => (
              <li key={d.status}>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="text-espresso-950">{STATUS_LABEL[d.status] ?? d.status}</span>
                  <span className="font-mono text-ink-500">{d.count}</span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-cream-200">
                  <div className="h-full rounded-full bg-gold-500" style={{ width: `${(d.count / maxStatus) * 100}%` }} />
                </div>
              </li>
            ))}
            {s.ordersByStatus.length === 0 && <li className="text-sm font-light text-ink-500">ยังไม่มีออร์เดอร์</li>}
          </ul>
        </section>

        {/* users */}
        <section className="rounded-2xl border border-gold-500/20 bg-cream-50 p-6">
          <h2 className="font-display text-xl font-medium text-espresso-950">ผู้ใช้ในระบบ</h2>
          <p className="mt-1 font-display text-3xl text-espresso-950">{s.counts.users.toLocaleString()}</p>
          <dl className="mt-4 grid grid-cols-3 gap-2">
            {s.usersByRole.map((u) => (
              <div key={u.role} className="rounded-xl bg-cream-100 px-3 py-2">
                <dt className="font-mono text-[10px] uppercase tracking-widest text-gold-600">
                  {ROLE_LABEL[u.role] ?? u.role}
                </dt>
                <dd className="mt-0.5 font-mono text-lg font-medium text-espresso-950">{u.count}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs font-light text-ink-500">สินค้าในระบบ {s.counts.products.toLocaleString()} รายการ</p>
        </section>
      </div>

      {/* top products — table view */}
      <section className="overflow-x-auto rounded-2xl border border-gold-500/20 bg-cream-50">
        <table className="w-full min-w-[32rem] text-left">
          <caption className="px-6 pt-6 text-left font-display text-xl font-medium text-espresso-950">
            เมนูขายดี
          </caption>
          <thead>
            <tr className="border-b border-gold-500/20 font-mono text-[11px] uppercase tracking-widest text-gold-600">
              <th className="px-6 py-3 font-normal">เมนู</th>
              <th className="px-6 py-3 text-right font-normal">ขายได้</th>
              <th className="px-6 py-3 text-right font-normal">รายได้</th>
            </tr>
          </thead>
          <tbody>
            {s.topProducts.map((p) => (
              <tr key={p.name} className="border-b border-gold-500/10 last:border-0">
                <td className="px-6 py-3 text-espresso-950">{p.name}</td>
                <td className="px-6 py-3 text-right font-mono text-sm text-espresso-950">{p.quantity}</td>
                <td className="px-6 py-3 text-right font-mono text-sm text-gold-600">{formatBaht(p.revenue)}</td>
              </tr>
            ))}
            {s.topProducts.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-4 text-sm font-light text-ink-500">
                  ยังไม่มีข้อมูลการขาย
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
