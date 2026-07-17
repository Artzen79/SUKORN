"use client";

import { useEffect, useState } from "react";

/**
 * Commerce fields live in the DB (admin edits them); presentation config —
 * option groups, set contents, nutrition — stays in the static data files.
 * Both are keyed by the same id ("mookata-s", "ala-fries"), so this hook just
 * supplies the DB half. Returns null until loaded; callers fall back to static.
 */
export type DbProduct = {
  id: string;
  name: string;
  price: number;
  imageUrl: string | null;
  isAvailable: boolean;
  stock: number;
};

export function useDbMenu() {
  const [byId, setById] = useState<Record<string, DbProduct> | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/products?type=FIXED_SET")
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        const map: Record<string, DbProduct> = {};
        for (const p of d.products ?? []) {
          map[p.id] = {
            id: p.id,
            name: p.name,
            price: Number(p.price),
            imageUrl: p.imageUrl,
            isAvailable: p.isAvailable,
            stock: p.stock,
          };
        }
        setById(map);
      })
      .catch(() => setById({}));
    return () => {
      alive = false;
    };
  }, []);

  return byId;
}
