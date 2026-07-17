"use client";

import { useState } from "react";
import { SetShowcase } from "@/components/shop/SetShowcase";
import { SetBuilder } from "@/components/shop/SetBuilder";
import { AlaCarteGroup } from "@/components/shop/AlaCarte";
import { ALA_CARTE } from "@/lib/alacarte-data";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "sets", label: "แบบเซ็ต" },
  { id: "custom", label: "สร้างเซ็ตเอง" },
  ...ALA_CARTE.map((g) => ({ id: g.id, label: g.title })),
];

export function ShopTabs() {
  const [tab, setTab] = useState("sets");
  const group = ALA_CARTE.find((g) => g.id === tab);

  return (
    <div>
      <div className="mb-12 flex justify-center">
        <div className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-gold-500/30 bg-cream-50 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "shrink-0 whitespace-nowrap rounded-full px-5 py-2.5 font-display text-base transition-all duration-300",
                tab === t.id ? "bg-espresso-950 text-gold-300" : "text-ink-500 hover:text-espresso-950"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "sets" && <SetShowcase />}
      {tab === "custom" && <SetBuilder />}
      {group && <AlaCarteGroup group={group} />}
    </div>
  );
}
