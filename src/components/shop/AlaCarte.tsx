"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { formatBaht } from "@/lib/utils";
import { ItemOptionsModal } from "@/components/shop/ItemOptionsModal";
import { ALA_VISUAL, type AlaGroup, type AlaItem } from "@/lib/alacarte-data";
import { ALA_IMAGES } from "@/lib/ala-images";
import { useDbMenu } from "@/lib/use-db-menu";

/** One à la carte category (ของกินเล่น / เครื่องดื่ม / ของหวาน) as a photo card grid.
 *  Name/price/image come from the DB (admin-editable); options stay static. */
export function AlaCarteGroup({ group }: { group: AlaGroup }) {
  const [picked, setPicked] = useState<AlaItem | null>(null);
  const db = useDbMenu();
  const visual = ALA_VISUAL[group.id] ?? ALA_VISUAL.snacks;

  const items = group.items
    .map((it) => {
      const row = db?.[it.id];
      return row ? { ...it, name: row.name, price: row.price, image: row.imageUrl ?? it.image, _hidden: !row.isAvailable } : it;
    })
    .filter((it) => !("_hidden" in it && it._hidden));

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-gold-600">{group.label}</p>
        <h2 className="mt-2 font-display text-4xl font-normal text-espresso-950">{group.title}</h2>
        <div aria-hidden className="rule-gold mx-auto mt-5 w-24" />
      </div>

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((it) => {
          const image = it.image ?? ALA_IMAGES[it.id];
          return (
            <div
              key={it.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-gold-500/20 bg-cream-50 transition-all duration-500 hover:-translate-y-1 hover:border-gold-500/60 hover:shadow-[0_18px_40px_-16px_rgba(180,84,46,0.35)]"
            >
              <div
                className="relative aspect-[4/3] overflow-hidden"
                style={{ background: image ? undefined : visual.gradient }}
              >
                {image ? (
                  <Image
                    src={image}
                    alt={it.name}
                    fill
                    sizes="(min-width:1024px) 25vw, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center text-5xl opacity-40">
                    {visual.emoji}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <p className="font-display text-base font-medium leading-tight text-espresso-950">{it.name}</p>
                {it.note && <p className="mt-0.5 text-xs font-light leading-snug text-ink-500 line-clamp-2">{it.note}</p>}
                {it.options && (
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-gold-600">
                    {it.options.length} ตัวเลือก
                  </p>
                )}
                <div className="mt-auto flex items-center justify-between pt-3">
                  <span className="font-mono text-base font-medium text-gold-600">{formatBaht(it.price)}</span>
                  <Button className="px-3.5 py-1.5" onClick={() => setPicked(it)}>
                    เพิ่ม
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ItemOptionsModal item={picked} onClose={() => setPicked(null)} />
    </div>
  );
}
