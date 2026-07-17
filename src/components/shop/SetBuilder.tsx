"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart-store";
import { formatBaht, cn } from "@/lib/utils";
import { ProductArt, pickIcon } from "@/components/shop/ProductArt";
import { INGREDIENT_IMAGES } from "@/lib/ingredient-images";
import { NUTRITION, DAILY_KCAL } from "@/lib/nutrition";

const kgLabel = (g: number) => (g >= 1000 ? `${(g / 1000).toFixed(2)} กก.` : `${Math.round(g)} ก.`);

type Ingredient = {
  id: string;
  name: string;
  price: number;
  unit: string;
  stock: number;
  category: { id: string; name: string; slug: string };
};

type Group = { id: string; name: string; slug: string; items: Ingredient[] };

/** Photo if the file exists, line icon if it 404s (map lists every ingredient,
 *  images get dropped in over time). */
function IngredientThumb({ ing, image }: { ing: Ingredient; image?: string }) {
  const [failed, setFailed] = useState(false);
  if (!image || failed) return <ProductArt variant={pickIcon(ing.name, ing.category.slug)} />;
  return (
    <Image
      src={image}
      alt={ing.name}
      fill
      sizes="(min-width:1024px) 20vw, 45vw"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}

const BROTHS = [
  { id: "clear", name: "ซุปใสกระดูก", emoji: "🍲" },
  { id: "dark", name: "ซุปดำสุกี้ยากี้", emoji: "🥢" },
  { id: "tomyum", name: "ต้มยำน้ำข้น", emoji: "🌶️" },
  { id: "mala", name: "หม่าล่าเข้มข้น", emoji: "🔥" },
];

const EQUIP_OPTIONS = {
  MOOKATA: [
    { id: "rent", name: "ยืม–คืน · มัดจำ (คืนเงินเมื่อส่งคืนอุปกรณ์)", price: 300 },
    { id: "buy", name: "ซื้อขาด · เตา + กระทะทองเหลือง", price: 590 },
    { id: "none", name: "ไม่ต้องใช้ (มีเตาเองแล้ว)", price: 0 },
  ],
  SHABU: [
    { id: "rent", name: "ยืม–คืน · มัดจำ (คืนเงินเมื่อส่งคืนอุปกรณ์)", price: 500 },
    { id: "buy", name: "ซื้อขาด · หม้อ 2 ช่อง + เตาไฟฟ้า", price: 890 },
    { id: "none", name: "ไม่ต้องใช้ (มีหม้อ/เตาเองแล้ว)", price: 0 },
  ],
};

const FUEL_OPTIONS = {
  MOOKATA: [
    { id: "charcoal", name: "ถ่าน 1 ถุง + ชุดจุดไฟ (แถม)", price: 0 },
    { id: "charcoal-extra", name: "ถ่านเพิ่มอีก 1 ถุง", price: 40 },
    { id: "gas", name: "เตาแก๊สปิคนิค + แก๊ส 1 กระป๋อง", price: 120 },
  ],
  SHABU: [
    { id: "electric", name: "ใช้ไฟบ้าน (แถมสายไฟยาว 5 ม.)", price: 0 },
    { id: "gas", name: "เตาแก๊สกระป๋อง (ไม่ต้องใช้ปลั๊ก)", price: 120 },
  ],
};

export function SetBuilder() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [mode, setMode] = useState<"MOOKATA" | "SHABU">("MOOKATA");
  const [broths, setBroths] = useState<string[]>([]);
  const [equipment, setEquipment] = useState("rent");
  const [fuel, setFuel] = useState("charcoal");
  const [activeCat, setActiveCat] = useState("");
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [people, setPeople] = useState(2);
  const addLine = useCartStore((s) => s.addLine);

  useEffect(() => {
    fetch("/api/products?type=INGREDIENT")
      .then((res) => res.json())
      .then((data) => setIngredients(data.products));
  }, []);

  // Reset stove/fuel selection when mode changes
  useEffect(() => {
    setEquipment("rent");
    setFuel(mode === "MOOKATA" ? "charcoal" : "electric");
  }, [mode]);

  const groups = useMemo<Group[]>(() => {
    const byCat = new Map<string, Group>();
    for (const ing of ingredients) {
      const g = byCat.get(ing.category.id) ?? { id: ing.category.id, name: ing.category.name, slug: ing.category.slug, items: [] };
      g.items.push(ing);
      byCat.set(ing.category.id, g);
    }
    return [...byCat.values()];
  }, [ingredients]);

  useEffect(() => {
    if (!activeCat && groups.length) setActiveCat(groups[0].id);
  }, [groups, activeCat]);

  const setQty = (id: string, qty: number) =>
    setSelected((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[id];
      else next[id] = qty;
      return next;
    });

  const unitPrice = useMemo(
    () =>
      Object.entries(selected).reduce((sum, [id, qty]) => {
        const ing = ingredients.find((i) => i.id === id);
        return sum + (ing ? ing.price * qty : 0);
      }, 0),
    [selected, ingredients]
  );

  const equipmentPrice = useMemo(() => {
    if (mode === "MOOKATA") {
      if (equipment === "rent") return 300;
      if (equipment === "buy") return 590;
      return 0;
    } else {
      if (equipment === "rent") return 500;
      if (equipment === "buy") return 890;
      return 0;
    }
  }, [mode, equipment]);

  const fuelPrice = useMemo(() => {
    if (mode === "MOOKATA") {
      if (fuel === "charcoal-extra") return 40;
      if (fuel === "gas") return 120;
      return 0;
    } else {
      if (fuel === "gas") return 120;
      return 0;
    }
  }, [mode, fuel]);

  const totalPrice = useMemo(() => unitPrice + equipmentPrice + fuelPrice, [unitPrice, equipmentPrice, fuelPrice]);

  // live weight + calories, recomputed on every +/- like the price
  const nutrition = useMemo(
    () =>
      Object.entries(selected).reduce(
        (acc, [id, qty]) => {
          const n = NUTRITION[id];
          if (n) {
            acc.grams += n.grams * qty;
            acc.kcal += n.kcal * qty;
          }
          return acc;
        },
        { grams: 0, kcal: 0 }
      ),
    [selected]
  );

  const itemCount = Object.values(selected).reduce((n, q) => n + q, 0);
  const selectedItems = ingredients.filter((i) => selected[i.id]);
  const activeGroup = groups.find((g) => g.id === activeCat);
  const catCount = (g: Group) => g.items.reduce((n, i) => n + (selected[i.id] ?? 0), 0);

  const toggleBroth = (id: string) =>
    setBroths((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 2 ? [...prev, id] : prev));

  const reset = () => {
    setSelected({});
    setBroths([]);
    setEquipment("rent");
    setFuel(mode === "MOOKATA" ? "charcoal" : "electric");
  };

  const handleAdd = () => {
    const chosenOptions: string[] = [];
    const equipOpt = (mode === "MOOKATA" ? EQUIP_OPTIONS.MOOKATA : EQUIP_OPTIONS.SHABU).find((o) => o.id === equipment);
    const fuelOpt = (mode === "MOOKATA" ? FUEL_OPTIONS.MOOKATA : FUEL_OPTIONS.SHABU).find((o) => o.id === fuel);
    
    if (equipOpt) {
      chosenOptions.push(equipOpt.name + (equipOpt.price > 0 ? ` (+฿${equipOpt.price})` : ""));
    }
    if (fuelOpt) {
      chosenOptions.push(fuelOpt.name + (fuelOpt.price > 0 ? ` (+฿${fuelOpt.price})` : ""));
    }

    addLine({
      kind: "CUSTOM",
      quantity: 1,
      unitPrice: totalPrice,
      mode,
      broths: mode === "SHABU" && broths.length ? broths.map((b) => BROTHS.find((x) => x.id === b)!.name) : undefined,
      options: chosenOptions,
      ingredients: Object.entries(selected).map(([productId, quantity]) => {
        const ing = ingredients.find((i) => i.id === productId)!;
        return { productId, name: ing.name, price: ing.price, quantity };
      }),
    });
    reset();
    setSummaryOpen(false);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_23rem]">
    <div className="grain relative overflow-hidden rounded-3xl border border-gold-500/25 bg-espresso-950 text-cream-100 shadow-[0_30px_80px_-30px_rgba(14,11,9,0.9)]">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(200,162,76,0.1),transparent_60%)]" />

      <div className="relative p-6 sm:p-9">
        {/* header + mode */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-gold-500">Atelier · จัดเอง</p>
            <h2 className="mt-2 font-display text-3xl font-normal italic text-cream-50">สร้างชุดของคุณเอง</h2>
            <p className="mt-1 text-sm font-light text-cream-200/65">เลือกสไตล์ · วัตถุดิบไม่จำกัด · ราคารวมคำนวณสด</p>
          </div>
          <div className="flex shrink-0 rounded-full border border-gold-500/30 bg-espresso-800 p-1">
            {(["MOOKATA", "SHABU"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={cn(
                  "rounded-full px-4 py-1.5 font-display text-sm transition-all duration-300",
                  mode === m ? "bg-gold-500 text-espresso-950" : "text-cream-200/70 hover:text-cream-50"
                )}
              >
                {m === "MOOKATA" ? "🔥 หมูกระทะ" : "🍲 ชาบู"}
              </button>
            ))}
          </div>
        </div>

        {/* step 1: broth (shabu) or grill note (mookata) */}
        <div className="mt-7">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.3em] text-gold-500">
            {mode === "SHABU" ? "01 · เลือกน้ำซุป (สูงสุด 2)" : "01 · เตาย่าง"}
          </p>
          {mode === "SHABU" ? (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {BROTHS.map((b) => {
                const on = broths.includes(b.id);
                return (
                  <button
                    key={b.id}
                    onClick={() => toggleBroth(b.id)}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition-all duration-300",
                      on ? "border-gold-400 bg-gold-500/15 text-cream-50" : "border-cream-100/10 bg-espresso-800 text-cream-200/70 hover:border-gold-500/40"
                    )}
                  >
                    <span className="text-lg">{b.emoji}</span>
                    <span className="font-medium leading-tight">{b.name}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-cream-100/10 bg-espresso-800 px-4 py-3 text-sm font-light text-cream-200/70">
              กระทะย่างทองเหลือง · มันหมู · เนยสด · น้ำจิ้มดั้งเดิม/มะขาม · น้ำจิ้มซีฟู้ด (แถมทุกชุด)
            </div>
          )}
        </div>

        {/* step 2: stove & fuel selection */}
        <div className="mt-7 grid gap-6 sm:grid-cols-2">
          {/* Stove selection */}
          <div>
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.3em] text-gold-500">
              {mode === "MOOKATA" ? "02 · เตาถ่าน & กระทะย่าง" : "02 · หม้อชาบู & เตาไฟฟ้า"}
            </p>
            <div className="space-y-2">
              {(mode === "MOOKATA" ? EQUIP_OPTIONS.MOOKATA : EQUIP_OPTIONS.SHABU).map((opt) => {
                const active = equipment === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setEquipment(opt.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl border p-3 text-left text-xs transition-all duration-300",
                      active
                        ? "border-gold-400 bg-gold-500/15 text-cream-50"
                        : "border-cream-100/10 bg-espresso-800 text-cream-200/70 hover:border-gold-500/40"
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={cn(
                        "h-4 w-4 rounded-full border flex items-center justify-center shrink-0",
                        active ? "border-gold-400" : "border-cream-200/30"
                      )}>
                        {active && <div className="h-2 w-2 bg-gold-400 rounded-full" />}
                      </div>
                      <span className="font-medium leading-tight">{opt.name}</span>
                    </div>
                    {opt.price > 0 && (
                      <span className="font-mono text-gold-400 font-semibold shrink-0 ml-2">
                        +{formatBaht(opt.price)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fuel selection */}
          <div>
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.3em] text-gold-500">
              {mode === "MOOKATA" ? "เชื้อเพลิง" : "พลังงาน"}
            </p>
            <div className="space-y-2">
              {(mode === "MOOKATA" ? FUEL_OPTIONS.MOOKATA : FUEL_OPTIONS.SHABU).map((opt) => {
                const active = fuel === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setFuel(opt.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl border p-3 text-left text-xs transition-all duration-300",
                      active
                        ? "border-gold-400 bg-gold-500/15 text-cream-50"
                        : "border-cream-100/10 bg-espresso-800 text-cream-200/70 hover:border-gold-500/40"
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={cn(
                        "h-4 w-4 rounded-full border flex items-center justify-center shrink-0",
                        active ? "border-gold-400" : "border-cream-200/30"
                      )}>
                        {active && <div className="h-2 w-2 bg-gold-400 rounded-full" />}
                      </div>
                      <span className="font-medium leading-tight">{opt.name}</span>
                    </div>
                    {opt.price > 0 && (
                      <span className="font-mono text-gold-400 font-semibold shrink-0 ml-2">
                        +{formatBaht(opt.price)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* step 3: category tabs */}
        <div className="mt-7">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.3em] text-gold-500">03 · เลือกวัตถุดิบ</p>
          {/* wrap instead of scroll — the card clips overflow, which sliced the last chip */}
          <div className="flex flex-wrap gap-1.5">
            {groups.map((g) => {
              const c = catCount(g);
              return (
                <button
                  key={g.id}
                  onClick={() => setActiveCat(g.id)}
                  className={cn(
                    "relative shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-300",
                    activeCat === g.id ? "bg-cream-50 text-espresso-950" : "bg-espresso-800 text-cream-200/70 hover:text-cream-50"
                  )}
                >
                  {g.name}
                  {c > 0 && (
                    <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-500 px-1 font-mono text-[10px] text-espresso-950">
                      {c}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ingredient grid */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
          {activeGroup?.items.map((ing) => {
            const qty = selected[ing.id] ?? 0;
            const out = ing.stock <= 0;
            const image = INGREDIENT_IMAGES[ing.id];
            return (
              <div
                key={ing.id}
                className={cn(
                  "flex flex-col rounded-2xl border p-3 transition-all duration-300",
                  qty > 0 ? "border-gold-400 bg-gold-500/10" : "border-cream-100/10 bg-espresso-800",
                  out && "opacity-40"
                )}
              >
                <div className="relative mb-2 h-20 w-full overflow-hidden rounded-xl bg-espresso-950/40">
                  <IngredientThumb ing={ing} image={image} />
                </div>
                <p className="text-sm font-medium leading-tight text-cream-50">{ing.name}</p>
                <p className="mt-0.5 font-mono text-xs text-cream-200/55">
                  {formatBaht(ing.price)}/{ing.unit}
                  {NUTRITION[ing.id] && ` · ${NUTRITION[ing.id].kcal} kcal`}
                </p>
                <div className="mt-3">
                  {qty === 0 ? (
                    <button
                      disabled={out}
                      onClick={() => setQty(ing.id, 1)}
                      className="w-full rounded-full border border-gold-500/50 py-1.5 text-sm font-medium text-gold-300 transition-colors hover:bg-gold-500 hover:text-espresso-950 disabled:pointer-events-none"
                    >
                      ＋ เพิ่ม
                    </button>
                  ) : (
                    <div className="flex items-center justify-between rounded-full bg-espresso-950 px-1 py-1">
                      <button
                        onClick={() => setQty(ing.id, qty - 1)}
                        className="grid h-7 w-7 place-items-center rounded-full text-gold-300 transition-colors hover:bg-espresso-700"
                      >
                        −
                      </button>
                      <span className="font-mono text-sm font-semibold text-cream-50">{qty}</span>
                      <button
                        onClick={() => setQty(ing.id, Math.min(qty + 1, ing.stock))}
                        className="grid h-7 w-7 place-items-center rounded-full text-gold-300 transition-colors hover:bg-espresso-700"
                      >
                        ＋
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* sticky summary — small screens only; desktop uses the side panel */}
      <div className="sticky bottom-0 z-10 border-t border-gold-500/25 bg-espresso-950/95 backdrop-blur lg:hidden">
        {/* expandable selected list */}
        <div
          className={cn(
            "overflow-hidden transition-[max-height] duration-500",
            summaryOpen ? "max-h-72" : "max-h-0"
          )}
        >
          <div className="no-scrollbar max-h-72 space-y-1.5 overflow-y-auto px-6 pt-5 sm:px-9">
            {mode === "SHABU" && broths.length > 0 && (
              <p className="text-xs font-light text-cream-200/60">
                น้ำซุป: {broths.map((b) => BROTHS.find((x) => x.id === b)!.name).join(" · ")}
              </p>
            )}
            {selectedItems.length === 0 && <p className="text-sm font-light text-cream-200/50">ยังไม่ได้เลือกวัตถุดิบ</p>}
            {selectedItems.map((i) => (
              <div key={i.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0 truncate text-cream-100">
                  {i.name} <span className="font-mono text-cream-200/50">×{selected[i.id]}</span>
                </span>
                <div className="flex items-center gap-3">
                  {NUTRITION[i.id] && (
                    <span className="font-mono text-xs text-cream-200/45">
                      {NUTRITION[i.id].kcal * selected[i.id]} kcal
                    </span>
                  )}
                  <span className="font-mono text-gold-300">{formatBaht(i.price * selected[i.id])}</span>
                  <button onClick={() => setQty(i.id, 0)} className="text-copper-400 hover:text-copper-500">
                    ลบ
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 px-6 py-4 sm:px-9">
          <button
            onClick={() => setSummaryOpen((v) => !v)}
            className="min-w-0 text-left"
            disabled={itemCount === 0}
          >
            <span className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-medium text-gold-400">{formatBaht(totalPrice)}</span>
              <span className="text-sm font-light text-cream-200/60">
                {itemCount} รายการ {itemCount > 0 && <span className="text-gold-500">{summaryOpen ? "▾" : "▴"}</span>}
              </span>
            </span>
            {/* live totals — update with every +/- */}
            <span className="mt-0.5 flex items-center gap-3 font-mono text-xs text-cream-200/60">
              <span>{kgLabel(nutrition.grams)}</span>
              <span aria-hidden className="text-gold-500/40">·</span>
              <span>{nutrition.kcal.toLocaleString()} kcal</span>
            </span>
          </button>
          <div className="flex items-center gap-3">
            {itemCount > 0 && (
              <button onClick={reset} className="text-sm font-light text-cream-200/50 hover:text-cream-100">
                ล้าง
              </button>
            )}
            <Button disabled={itemCount === 0} onClick={handleAdd}>
              ใส่ตะกร้า
            </Button>
          </div>
        </div>
      </div>
    </div>

      {/* live summary of the set being built — desktop side panel */}
      <aside className="hidden h-fit lg:sticky lg:top-20 lg:block">
        <div className="rounded-2xl border border-gold-500/25 bg-cream-50 p-6">
          <div className="flex items-baseline justify-between">
            <p className="font-display text-2xl font-medium text-espresso-950">สรุปชุดที่สร้าง</p>
            <span className="font-mono text-[11px] uppercase tracking-widest text-gold-600">Live</span>
          </div>
          <p className="mt-1 text-sm font-light text-ink-500">
            {mode === "SHABU" ? "🍲 ชาบู" : "🔥 หมูกระทะ"}
            {mode === "SHABU" && broths.length > 0 && ` · ${broths.map((b) => BROTHS.find((x) => x.id === b)!.name).join(" · ")}`}
          </p>

          {itemCount === 0 ? (
            <p className="mt-4 text-sm font-light text-ink-500">ยังไม่ได้เลือกวัตถุดิบ — กด ＋ เพิ่ม แล้วยอดจะขึ้นตรงนี้</p>
          ) : (
            <>
              <dl className="mt-4 grid grid-cols-2 gap-2">
                {[
                  ["รายการ", `${itemCount}`],
                  ["น้ำหนัก", kgLabel(nutrition.grams)],
                  ["แคลอรี่", nutrition.kcal.toLocaleString()],
                  ["ราคา", formatBaht(totalPrice)],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-cream-100 px-3 py-2.5">
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-gold-600">{k}</dt>
                    <dd className="mt-0.5 font-mono text-lg font-medium text-espresso-950">{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-4 border-t border-gold-500/15 pt-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-espresso-950">ต่อคน</p>
                  <div className="flex items-center rounded-full border border-gold-500/30 p-0.5">
                    <button
                      aria-label="ลดจำนวนคน"
                      disabled={people <= 1}
                      onClick={() => setPeople((p) => Math.max(1, p - 1))}
                      className="grid h-6 w-6 place-items-center rounded-full text-espresso-950 hover:bg-cream-200 disabled:opacity-30"
                    >
                      −
                    </button>
                    <span className="w-10 text-center font-mono text-xs font-semibold">{people} คน</span>
                    <button
                      aria-label="เพิ่มจำนวนคน"
                      onClick={() => setPeople((p) => p + 1)}
                      className="grid h-6 w-6 place-items-center rounded-full text-espresso-950 hover:bg-cream-200"
                    >
                      ＋
                    </button>
                  </div>
                </div>
                <p className="mt-2 font-mono text-sm text-espresso-950">
                  {Math.round(nutrition.kcal / people).toLocaleString()} kcal · {kgLabel(nutrition.grams / people)} ·{" "}
                  {formatBaht(Math.round(totalPrice / people))}
                </p>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-cream-200">
                  <div
                    className="h-full rounded-full bg-gold-500 transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.round((nutrition.kcal / people / DAILY_KCAL) * 100))}%` }}
                  />
                </div>
                <p className="mt-1 font-mono text-[10px] text-ink-500">
                  {Math.min(100, Math.round((nutrition.kcal / people / DAILY_KCAL) * 100))}% ของ{" "}
                  {DAILY_KCAL.toLocaleString()} kcal/วัน
                </p>
              </div>

              <ul className="no-scrollbar mt-4 max-h-[26rem] space-y-2.5 overflow-y-auto border-t border-gold-500/15 pt-4">
                {selectedItems.map((i) => (
                  <li key={i.id} className="flex items-start justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <p className="truncate text-espresso-950">
                        {i.name} <span className="font-mono text-xs text-ink-500">×{selected[i.id]}</span>
                      </p>
                      {NUTRITION[i.id] && (
                        <p className="font-mono text-[10px] text-ink-500">
                          {kgLabel(NUTRITION[i.id].grams * selected[i.id])} ·{" "}
                          {(NUTRITION[i.id].kcal * selected[i.id]).toLocaleString()} kcal
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono text-xs text-gold-600">{formatBaht(i.price * selected[i.id])}</span>
                      <button onClick={() => setQty(i.id, 0)} className="text-xs text-copper-500 hover:text-copper-600">
                        ลบ
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-col gap-2">
                <Button className="w-full" onClick={handleAdd}>
                  ใส่ตะกร้า · {formatBaht(totalPrice)}
                </Button>
                <button onClick={reset} className="w-full text-xs font-light text-ink-500 hover:text-espresso-950">
                  ล้างทั้งหมด
                </button>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
