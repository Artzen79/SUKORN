"use client";

import { useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cart-store";
import { useMounted } from "@/lib/use-mounted";
import { formatBaht } from "@/lib/utils";
import { lineNutrition, DAILY_KCAL } from "@/lib/nutrition";
import { Button } from "@/components/ui/button";

const kg = (g: number) => (g >= 1000 ? `${(g / 1000).toFixed(2)} กก.` : `${Math.round(g)} ก.`);

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-gold-500/20 bg-cream-50 p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-600">{label}</p>
      <p className="mt-2 font-display text-3xl font-medium text-espresso-950">{value}</p>
      {sub && <p className="mt-0.5 text-xs font-light text-ink-500">{sub}</p>}
    </div>
  );
}

export default function SummaryPage() {
  const mounted = useMounted();
  const lines = useCartStore((s) => s.lines);
  const [people, setPeople] = useState(2);

  if (!mounted) return null;

  const rows = lines.map((l) => {
    const n = lineNutrition(l);
    const price = (l.kind === "SET" ? l.price : l.unitPrice) * l.quantity;
    const name = l.kind === "SET" ? l.name : `ชุดจัดเอง · ${l.mode === "SHABU" ? "ชาบู" : "หมูกระทะ"}`;
    const detail =
      l.kind === "CUSTOM"
        ? l.ingredients.map((i) => `${i.name} ×${i.quantity}`).join(" · ")
        : (l.options ?? []).join(" · ");
    return { id: l.id, name, detail, qty: l.quantity, price, ...n };
  });

  const totalItems = rows.reduce((s, r) => s + r.qty, 0);
  const totalPrice = rows.reduce((s, r) => s + r.price, 0);
  const totalGrams = rows.reduce((s, r) => s + r.grams, 0);
  const totalKcal = rows.reduce((s, r) => s + r.kcal, 0);
  const unknown = rows.some((r) => !r.known);
  const kcalPerPerson = people > 0 ? Math.round(totalKcal / people) : 0;
  const pct = Math.min(100, Math.round((kcalPerPerson / DAILY_KCAL) * 100));

  if (rows.length === 0) {
    return (
      <div className="mx-auto max-w-md py-24 text-center">
        <h1 className="font-display text-3xl text-espresso-950">ยังไม่มีรายการ</h1>
        <p className="mt-2 text-sm font-light text-ink-500">เลือกเซ็ตหรือจัดวัตถุดิบก่อน แล้วกลับมาดูสรุป</p>
        <Link href="/shop" className="mt-6 inline-block">
          <Button>ไปเลือกอาหาร</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-4">
      <div className="mb-8 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-gold-600">Order Summary</p>
        <h1 className="mt-2 font-display text-4xl font-normal text-espresso-950">สรุปออร์เดอร์</h1>
        <div aria-hidden className="rule-gold mx-auto mt-5 w-24" />
      </div>

      {/* headline numbers */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tile label="รายการ" value={`${totalItems}`} sub={`${rows.length} บรรทัด`} />
        <Tile label="น้ำหนักรวม" value={kg(totalGrams)} sub="ประมาณการ" />
        <Tile label="แคลอรี่รวม" value={`${totalKcal.toLocaleString()} kcal`} sub={unknown ? "บางรายการไม่มีข้อมูล" : "ประมาณการ"} />
        <Tile label="ราคารวม" value={formatBaht(totalPrice)} sub="ยังไม่รวมค่าส่ง" />
      </div>

      {/* per-person meter */}
      <div className="mt-6 rounded-2xl border border-gold-500/20 bg-cream-50 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-display text-lg font-medium text-espresso-950">แคลอรี่ต่อคน</p>
            <p className="text-xs font-light text-ink-500">อ้างอิงความต้องการ {DAILY_KCAL.toLocaleString()} kcal/วัน</p>
          </div>
          <div className="flex items-center rounded-full border border-gold-500/30 bg-cream-100 p-0.5">
            <button
              aria-label="ลดจำนวนคน"
              disabled={people <= 1}
              onClick={() => setPeople((p) => Math.max(1, p - 1))}
              className="grid h-8 w-8 place-items-center rounded-full text-espresso-950 hover:bg-cream-200 disabled:opacity-30"
            >
              −
            </button>
            <span className="w-16 text-center font-mono text-sm font-semibold text-espresso-950">{people} คน</span>
            <button
              aria-label="เพิ่มจำนวนคน"
              onClick={() => setPeople((p) => p + 1)}
              className="grid h-8 w-8 place-items-center rounded-full text-espresso-950 hover:bg-cream-200"
            >
              ＋
            </button>
          </div>
        </div>

        <div className="mt-5 flex items-baseline gap-3">
          <span className="font-display text-4xl font-medium text-espresso-950">
            {kcalPerPerson.toLocaleString()}
          </span>
          <span className="font-mono text-sm text-ink-500">kcal / คน · {kg(totalGrams / people)} / คน</span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-cream-200">
          <div className="h-full rounded-full bg-gold-500 transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 font-mono text-xs text-ink-500">
          {pct}% ของพลังงานที่ควรได้รับต่อวัน · {formatBaht(Math.round(totalPrice / people))} / คน
        </p>
      </div>

      {/* line breakdown */}
      <div className="mt-8 overflow-x-auto rounded-2xl border border-gold-500/20 bg-cream-50">
        <table className="w-full min-w-[40rem] text-left">
          <thead>
            <tr className="border-b border-gold-500/20 font-mono text-[11px] uppercase tracking-widest text-gold-600">
              <th className="px-5 py-3 font-normal">รายการ</th>
              <th className="px-5 py-3 text-right font-normal">จำนวน</th>
              <th className="px-5 py-3 text-right font-normal">น้ำหนัก</th>
              <th className="px-5 py-3 text-right font-normal">แคลอรี่</th>
              <th className="px-5 py-3 text-right font-normal">ราคา</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-gold-500/10 last:border-0 align-top">
                <td className="px-5 py-4">
                  <p className="font-display font-medium text-espresso-950">{r.name}</p>
                  {r.detail && <p className="mt-0.5 text-xs font-light text-ink-500">{r.detail}</p>}
                </td>
                <td className="px-5 py-4 text-right font-mono text-sm text-espresso-950">×{r.qty}</td>
                <td className="px-5 py-4 text-right font-mono text-sm text-espresso-950">
                  {r.known ? kg(r.grams) : "—"}
                </td>
                <td className="px-5 py-4 text-right font-mono text-sm text-espresso-950">
                  {r.known ? `${r.kcal.toLocaleString()}` : "—"}
                </td>
                <td className="px-5 py-4 text-right font-mono text-sm text-gold-600">{formatBaht(r.price)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-gold-500/30 font-medium">
              <td className="px-5 py-4 font-display text-espresso-950">รวม</td>
              <td className="px-5 py-4 text-right font-mono text-sm text-espresso-950">×{totalItems}</td>
              <td className="px-5 py-4 text-right font-mono text-sm text-espresso-950">{kg(totalGrams)}</td>
              <td className="px-5 py-4 text-right font-mono text-sm text-espresso-950">{totalKcal.toLocaleString()}</td>
              <td className="px-5 py-4 text-right font-mono text-sm text-gold-600">{formatBaht(totalPrice)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {unknown && (
        <p className="mt-3 text-center text-xs font-light text-copper-500">
          * บางรายการยังไม่มีข้อมูลน้ำหนัก/แคลอรี่ จึงไม่ถูกนับในยอดรวม
        </p>
      )}

      <div className="mt-8 flex justify-center gap-3">
        <Link href="/shop">
          <Button variant="outline">เลือกเพิ่ม</Button>
        </Link>
        <Link href="/checkout">
          <Button>ไปชำระเงิน</Button>
        </Link>
      </div>
    </div>
  );
}
