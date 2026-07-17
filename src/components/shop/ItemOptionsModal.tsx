"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart-store";
import { formatBaht, cn } from "@/lib/utils";
import type { AlaItem } from "@/lib/alacarte-data";

/** Delivery-app style options popup: pick choices per group, quantity, note. */
export function ItemOptionsModal({ item, onClose }: { item: AlaItem | null; onClose: () => void }) {
  const addLine = useCartStore((s) => s.addLine);
  const [single, setSingle] = useState<Record<string, string>>({});
  const [multi, setMulti] = useState<Record<string, string[]>>({});
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // lock background scroll while the sheet is open
  useEffect(() => {
    if (!item) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [item]);

  // reset + preselect the first choice of each required single group
  useEffect(() => {
    if (!item) return;
    const s: Record<string, string> = {};
    for (const g of item.options ?? []) {
      if (g.type === "single" && g.required) s[g.id] = g.options[0].id;
    }
    setSingle(s);
    setMulti({});
    setQty(1);
    setNote("");
  }, [item]);

  const chosen = useMemo(() => {
    if (!item) return [] as { groupId: string; optionId: string; name: string; price: number }[];
    const out: { groupId: string; optionId: string; name: string; price: number }[] = [];
    for (const g of item.options ?? []) {
      if (g.type === "single") {
        const o = g.options.find((x) => x.id === single[g.id]);
        if (o) out.push({ groupId: g.id, optionId: o.id, name: o.name, price: o.price ?? 0 });
      } else {
        for (const id of multi[g.id] ?? []) {
          const o = g.options.find((x) => x.id === id);
          if (o) out.push({ groupId: g.id, optionId: o.id, name: o.name, price: o.price ?? 0 });
        }
      }
    }
    return out;
  }, [item, single, multi]);

  if (!item || !mounted) return null;

  const unitPrice = item.price + chosen.reduce((s, o) => s + o.price, 0);
  const missing = (item.options ?? []).filter(
    (g) => g.required && (g.type === "single" ? !single[g.id] : !(multi[g.id]?.length ?? 0))
  );

  const toggleMulti = (gid: string, oid: string, max?: number) =>
    setMulti((prev) => {
      const cur = prev[gid] ?? [];
      if (cur.includes(oid)) return { ...prev, [gid]: cur.filter((x) => x !== oid) };
      if (max && cur.length >= max) return prev;
      return { ...prev, [gid]: [...cur, oid] };
    });

  const submit = () => {
    if (missing.length) return;
    addLine({
      kind: "SET",
      productId: item.id,
      name: item.name,
      price: unitPrice,
      quantity: qty,
      options: chosen.map((o) => o.name),
      selectedOptions: chosen.map((o) => ({ groupId: o.groupId, optionId: o.optionId })),
      note: note.trim() || undefined,
    });
    onClose();
  };

  // Portal to <body>: an ancestor with will-change/transform (the Reveal wrapper)
  // would otherwise become the containing block for this fixed overlay.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-espresso-950/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-gold-500/30 bg-cream-50 shadow-2xl sm:rounded-3xl">
        {/* header */}
        <div className="flex items-start justify-between gap-4 border-b border-gold-500/20 px-6 py-5">
          <div>
            <h3 className="font-display text-2xl font-medium text-espresso-950">{item.name}</h3>
            <p className="mt-0.5 font-mono text-sm text-gold-600">{formatBaht(item.price)}</p>
          </div>
          <button onClick={onClose} className="text-sm text-ink-500 hover:text-espresso-950">
            ปิด ✕
          </button>
        </div>

        {/* option groups */}
        <div className="no-scrollbar flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {(item.options ?? []).map((g) => (
            <div key={g.id}>
              <div className="mb-2 flex items-baseline gap-2">
                <p className="font-display text-base font-medium text-espresso-950">{g.title}</p>
                {g.required ? (
                  <span className="font-mono text-[10px] uppercase tracking-widest text-copper-500">จำเป็น</span>
                ) : (
                  <span className="font-mono text-[10px] uppercase tracking-widest text-ink-500">ไม่บังคับ</span>
                )}
                {g.type === "multi" && g.max && (
                  <span className="ml-auto font-mono text-[10px] text-ink-500">เลือกได้ {g.max}</span>
                )}
              </div>
              <div className="space-y-1.5">
                {g.options.map((o) => {
                  const on =
                    g.type === "single" ? single[g.id] === o.id : (multi[g.id] ?? []).includes(o.id);
                  return (
                    <button
                      key={o.id}
                      onClick={() =>
                        g.type === "single"
                          ? setSingle((p) => ({ ...p, [g.id]: o.id }))
                          : toggleMulti(g.id, o.id, g.max)
                      }
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm transition-all",
                        on ? "border-gold-500 bg-gold-500/10" : "border-gold-500/20 bg-cream-100 hover:border-gold-500/50"
                      )}
                    >
                      <span className="flex items-center gap-3">
                        {g.type === "single" ? (
                          <span
                            className={cn(
                              "grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-colors duration-200",
                              on ? "border-gold-500" : "border-ink-300"
                            )}
                          >
                            <span
                              className={cn(
                                "h-2.5 w-2.5 rounded-full bg-gold-500 transition-transform duration-200",
                                on ? "scale-100" : "scale-0"
                              )}
                            />
                          </span>
                        ) : (
                          <span
                            className={cn(
                              "grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 transition-colors duration-200",
                              on ? "border-gold-500 bg-gold-500" : "border-ink-300"
                            )}
                          >
                            <svg
                              viewBox="0 0 24 24"
                              className={cn("h-3.5 w-3.5 transition-opacity duration-200", on ? "opacity-100" : "opacity-0")}
                              fill="none"
                              stroke="#141019"
                              strokeWidth="3.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M20 6 9 17l-5-5" />
                            </svg>
                          </span>
                        )}
                        <span className="text-espresso-950">{o.name}</span>
                      </span>
                      {o.price ? <span className="font-mono text-xs text-gold-600">+{formatBaht(o.price)}</span> : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div>
            <p className="mb-2 font-display text-base font-medium text-espresso-950">หมายเหตุถึงร้าน</p>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="เช่น ไม่ใส่ผักชี, แยกน้ำจิ้ม"
              className="w-full rounded-xl border border-gold-500/25 bg-cream-100 px-4 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-gold-500"
            />
          </div>
        </div>

        {/* footer */}
        <div className="border-t border-gold-500/20 bg-cream-50 px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 rounded-full border border-gold-500/30 px-1 py-1">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="grid h-8 w-8 place-items-center rounded-full text-espresso-950 hover:bg-cream-200"
              >
                −
              </button>
              <span className="w-6 text-center font-mono text-sm font-semibold">{qty}</span>
              <button
                onClick={() => setQty((q) => q + 1)}
                className="grid h-8 w-8 place-items-center rounded-full text-espresso-950 hover:bg-cream-200"
              >
                ＋
              </button>
            </div>
            <Button onClick={submit} disabled={missing.length > 0} className="flex-1 py-3">
              {missing.length > 0 ? `เลือก${missing[0].title}ก่อน` : `ใส่ตะกร้า · ${formatBaht(unitPrice * qty)}`}
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
