"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { formatBaht, cn } from "@/lib/utils";
import {
  SETS,
  SET_EQUIPMENT,
  SET_VISUAL,
  CATEGORY_META,
  setOptions,
  type ComboSet,
  type SetCategory,
} from "@/lib/sets-data";
import { DISH_IMAGES } from "@/lib/dish-images";
import { ItemOptionsModal } from "@/components/shop/ItemOptionsModal";
import type { AlaItem } from "@/lib/alacarte-data";
import { useDbMenu, type DbProduct } from "@/lib/use-db-menu";

const CATS: SetCategory[] = ["mookata", "shabu"];

function SetCard({ set, db, onPick }: { set: ComboSet; db: DbProduct | undefined; onPick: (item: AlaItem) => void }) {
  const [open, setOpen] = useState(false);
  const image = db?.imageUrl ?? set.image ?? DISH_IMAGES[set.id];
  const name = db?.name ?? set.name;
  const priceMin = db?.price ?? set.priceMin;
  // the static range's upper bound is only meaningful while the DB price matches its lower bound
  const priceMax = db && db.price !== set.priceMin ? null : set.priceMax;

  return (
    <div
      className={cn(
        "relative flex flex-col overflow-hidden rounded-2xl border bg-cream-50 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_50px_-20px_rgba(180,84,46,0.4)]",
        set.highlight ? "border-gold-500/70 shadow-[0_0_0_1px_theme(colors.gold.500/0.3)]" : "border-gold-500/20"
      )}
    >
      {/* photo / poster header */}
      <div className="relative aspect-[4/3] overflow-hidden" style={{ background: image ? undefined : SET_VISUAL[set.category].gradient }}>
        {image ? (
          <Image src={image} alt={name} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-7xl opacity-40">{SET_VISUAL[set.category].emoji}</span>
        )}
        {set.highlight && (
          <span className="absolute left-4 top-4 rounded-full bg-espresso-950 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-gold-300">
            ✦ ขายดีที่สุด
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-600">Size {set.size}</p>
          <h3 className="mt-1 font-display text-2xl font-medium leading-tight text-espresso-950">{name}</h3>
          <p className="mt-1 text-sm font-light text-ink-500">{set.serves} · {set.tagline}</p>
        </div>
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold-500/40 font-display text-xl text-gold-600">
          {set.size}
        </span>
      </div>

      <div className="mt-5">
        {priceMax ? (
          <>
            <p className="font-mono text-[10px] uppercase tracking-widest text-ink-500">เริ่มต้น</p>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-3xl font-medium text-gold-600">{formatBaht(priceMin)}</span>
              <span className="font-mono text-xs text-ink-500">ราคาขึ้นอยู่กับตัวเลือก</span>
            </div>
          </>
        ) : (
          <span className="font-mono text-3xl font-medium text-gold-600">{formatBaht(priceMin)}</span>
        )}
      </div>

      {/* preview: first group inline */}
      <p className="mt-4 text-sm font-light leading-relaxed text-espresso-800/80 line-clamp-2">
        {set.groups[0].items.slice(0, 4).join(" · ")} …
      </p>

      <button
        onClick={() => setOpen((v) => !v)}
        className="mt-3 self-start font-body text-sm font-medium text-copper-500 transition-colors hover:text-copper-600"
      >
        {open ? "ซ่อนรายการ ↑" : "ดูวัตถุดิบทั้งหมด ↓"}
      </button>

      {open && (
        <div className="mt-4 space-y-4 border-t border-dashed border-gold-500/30 pt-4">
          {set.groups.map((g) => (
            <div key={g.title}>
              <p className="font-display text-sm font-medium text-espresso-950">{g.title}</p>
              <ul className="mt-1 flex flex-wrap gap-1.5">
                {g.items.map((it) => (
                  <li key={it} className="rounded-full bg-cream-200 px-2.5 py-1 text-xs font-light text-espresso-800">
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="text-xs font-light text-ink-500">
            <span className="font-medium text-gold-600">เครื่องดื่ม:</span> {set.drink}
          </p>
        </div>
      )}

      <Button
        className="mt-6 w-full"
        onClick={() => onPick({ id: set.id, name, price: priceMin, options: setOptions(set.category) })}
      >
        เลือกเซ็ตนี้
      </Button>
      </div>
    </div>
  );
}

export function SetShowcase() {
  const [cat, setCat] = useState<SetCategory>("mookata");
  const [picked, setPicked] = useState<AlaItem | null>(null);
  const db = useDbMenu();
  const meta = CATEGORY_META[cat];
  const sets = SETS.filter((s) => s.category === cat);

  return (
    <div>
      <div className="mb-8 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-gold-600">Signature Sets</p>
        <h2 className="mt-2 font-display text-4xl font-normal text-espresso-950">เลือกเซ็ตโปรด</h2>
        <div aria-hidden className="rule-gold mx-auto mt-5 w-24" />
      </div>

      {/* category toggle */}
      <div className="mx-auto mb-3 flex w-full max-w-xs rounded-full border border-gold-500/30 bg-cream-50 p-1">
        {CATS.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={cn(
              "flex-1 rounded-full px-4 py-2 font-display text-base transition-all duration-300",
              cat === c ? "bg-espresso-950 text-gold-300" : "text-ink-500 hover:text-espresso-950"
            )}
          >
            {CATEGORY_META[c].th}
          </button>
        ))}
      </div>
      <p className="mb-8 text-center text-sm font-light text-ink-500">{meta.note}</p>

      <div className="grid gap-6 md:grid-cols-3 items-start">
        {sets.map((set) => (
          <SetCard key={set.id} set={set} db={db?.[set.id]} onPick={setPicked} />
        ))}
      </div>

      <p className="mt-6 text-center font-mono text-[11px] uppercase tracking-widest text-ink-500">
        อุปกรณ์ประจำเซ็ต · {SET_EQUIPMENT[cat]}
      </p>

      <ItemOptionsModal item={picked} onClose={() => setPicked(null)} />
    </div>
  );
}
