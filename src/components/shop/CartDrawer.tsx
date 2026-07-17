"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { useCartStore } from "@/store/cart-store";
import { Button } from "@/components/ui/button";
import { formatBaht, cn } from "@/lib/utils";
import { useMounted } from "@/lib/use-mounted";

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const mounted = useMounted();
  // Subscribe with selectors — a whole-state destructure can hand back a stale
  // snapshot after persist rehydrates, which showed a total with no line items.
  const lines = useCartStore((s) => s.lines);
  const removeLine = useCartStore((s) => s.removeLine);
  const setQuantity = useCartStore((s) => s.setQuantity);
  // Derive the total from the same array the list renders, so they can't disagree.
  const total = lines.reduce((sum, l) => sum + (l.kind === "SET" ? l.price : l.unitPrice) * l.quantity, 0);

  // Portal to <body>: the Header's backdrop-blur makes it the containing block
  // for fixed children, which squashed this drawer down to the header's height.
  if (!mounted) return null;

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-50 transition-opacity",
        open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      )}
    >
      <div className="absolute inset-0 bg-espresso-950/70 backdrop-blur-sm" onClick={onClose} />
      <div
        className={cn(
          "absolute right-0 top-0 flex h-full w-full max-w-sm flex-col border-l border-gold-500/30 bg-cream-100 p-6 shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)]",
          open ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="mb-5 flex items-center justify-between border-b border-gold-500/25 pb-4">
          <h2 className="font-display text-2xl font-normal text-espresso-950">ตะกร้าของคุณ</h2>
          <button onClick={onClose} className="text-sm font-medium text-ink-500 transition-colors hover:text-espresso-950">
            ปิด ✕
          </button>
        </div>

        {lines.length === 0 && <p className="font-light text-ink-500">ยังไม่มีสินค้าในตะกร้า</p>}

        <ul className="no-scrollbar flex-1 space-y-3 overflow-y-auto">
          {lines.map((line) => (
            <li key={line.id} className="rounded-xl border border-gold-500/20 bg-cream-50 p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-display font-medium text-espresso-950">
                    {line.kind === "SET"
                      ? line.name
                      : `ชุดจัดเอง · ${line.mode === "SHABU" ? "ชาบู" : "หมูกระทะ"}`}
                  </p>
                  {line.kind === "CUSTOM" && (
                    <>
                      {line.broths && line.broths.length > 0 && (
                        <p className="text-xs font-medium text-gold-600">น้ำซุป: {line.broths.join(" · ")}</p>
                      )}
                      {line.options && line.options.length > 0 && (
                        <p className="text-xs font-medium text-gold-600">ตัวเลือก: {line.options.join(" · ")}</p>
                      )}
                      <p className="text-xs font-light text-ink-500">
                        {line.ingredients.map((i) => `${i.name} x${i.quantity}`).join(", ")}
                      </p>
                    </>
                  )}
                  {line.kind === "SET" && line.options && line.options.length > 0 && (
                    <p className="text-xs font-light text-ink-500">{line.options.join(" · ")}</p>
                  )}
                  {line.kind === "SET" && line.note && (
                    <p className="text-xs font-light italic text-copper-500">“{line.note}”</p>
                  )}
                </div>
                <button onClick={() => removeLine(line.id)} className="text-sm font-medium text-copper-500 transition-colors hover:text-copper-600">
                  ลบ
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center rounded-full border border-gold-500/30 bg-cream-100 p-0.5">
                  <button
                    aria-label="ลดจำนวน"
                    disabled={line.quantity <= 1}
                    onClick={() => setQuantity(line.id, line.quantity - 1)}
                    className="grid h-7 w-7 place-items-center rounded-full text-espresso-950 transition-colors hover:bg-cream-200 disabled:opacity-30 disabled:hover:bg-transparent"
                  >
                    −
                  </button>
                  <span className="w-7 text-center font-mono text-sm font-semibold text-espresso-950">
                    {line.quantity}
                  </span>
                  <button
                    aria-label="เพิ่มจำนวน"
                    onClick={() => setQuantity(line.id, line.quantity + 1)}
                    className="grid h-7 w-7 place-items-center rounded-full text-espresso-950 transition-colors hover:bg-cream-200"
                  >
                    ＋
                  </button>
                </div>
                <span className="font-mono font-medium text-gold-600">
                  {formatBaht((line.kind === "SET" ? line.price : line.unitPrice) * line.quantity)}
                </span>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-5 border-t border-dashed border-gold-500/40 pt-5">
          <div className="mb-4 flex items-center justify-between text-base font-medium text-espresso-950">
            <span>ยอดรวม</span>
            <span className="font-mono text-gold-600">{formatBaht(total)}</span>
          </div>
          {/* flex column — <Link> is inline, so space-y between them collapsed */}
          <div className="flex flex-col gap-2">
            <Link href="/summary" className="block">
              <Button variant="outline" className="w-full" disabled={lines.length === 0} onClick={onClose}>
                ดูสรุป · น้ำหนัก & แคลอรี่
              </Button>
            </Link>
            <Link href="/checkout" className="block">
              <Button className="w-full" disabled={lines.length === 0} onClick={onClose}>
                ไปชำระเงิน
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
