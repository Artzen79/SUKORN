"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { formatBaht, cn } from "@/lib/utils";

type Category = { id: string; name: string; slug: string };
type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  unit: string;
  imageUrl: string | null;
  type: "FIXED_SET" | "INGREDIENT";
  stock: number;
  isAvailable: boolean;
  category: Category;
};

type Draft = {
  name: string;
  categoryId: string;
  price: string;
  unit: string;
  type: "FIXED_SET" | "INGREDIENT";
  description: string;
  imageUrl: string;
  stock: string;
  isAvailable: boolean;
};

const emptyDraft = (categoryId = ""): Draft => ({
  name: "",
  categoryId,
  price: "",
  unit: "ชุด",
  type: "INGREDIENT",
  description: "",
  imageUrl: "",
  stock: "100",
  isAvailable: true,
});

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [editing, setEditing] = useState<string | null>(null);
  const [filter, setFilter] = useState<"ALL" | "FIXED_SET" | "INGREDIENT">("ALL");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const ingredientCount = products.filter((p) => p.type === "INGREDIENT").length;

  const seedIngredients = async () => {
    setSeeding(true);
    setMsg("");
    const res = await fetch("/api/admin/seed-ingredients", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setSeeding(false);
    if (!res.ok) {
      setMsg(data.error ?? "เติมวัตถุดิบไม่สำเร็จ");
      return;
    }
    setMsg(`เติมแล้ว ${data.ingredients} วัตถุดิบ / ${data.categories} หมวดหมู่`);
    load();
  };

  const load = () =>
    fetch("/api/admin/products")
      .then((r) => r.json())
      .then((d) => {
        setProducts(d.products ?? []);
        setCategories(d.categories ?? []);
        if (!draft.categoryId && d.categories?.[0]) setDraft((p) => ({ ...p, categoryId: d.categories[0].id }));
      });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const body = (d: Draft) => ({
    name: d.name,
    categoryId: d.categoryId,
    price: Number(d.price || 0),
    unit: d.unit,
    type: d.type,
    description: d.description || null,
    imageUrl: d.imageUrl || null,
    stock: Number(d.stock || 0),
    isAvailable: d.isAvailable,
  });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const res = await fetch(editing ? `/api/admin/products/${editing}` : "/api/admin/products", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body(draft)),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setMsg(data.error ?? "บันทึกไม่สำเร็จ");
    setMsg(editing ? "แก้ไขแล้ว" : "เพิ่มเมนูแล้ว");
    setDraft(emptyDraft(categories[0]?.id));
    setEditing(null);
    load();
  };

  const edit = (p: Product) => {
    setEditing(p.id);
    setDraft({
      name: p.name,
      categoryId: p.category.id,
      price: String(p.price),
      unit: p.unit,
      type: p.type,
      description: p.description ?? "",
      imageUrl: p.imageUrl ?? "",
      stock: String(p.stock),
      isAvailable: p.isAvailable,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggle = async (p: Product) => {
    await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: !p.isAvailable }),
    });
    load();
  };

  const remove = async (p: Product) => {
    if (!confirm(`ลบ "${p.name}" ?`)) return;
    const res = await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    setMsg(data.hidden ? data.reason : "ลบแล้ว");
    load();
  };

  const shown = products.filter((p) => filter === "ALL" || p.type === filter);
  // group into the section-per-category layout, in the same order categories load in
  const grouped = categories
    .map((c) => ({ category: c, items: shown.filter((p) => p.category.id === c.id) }))
    .filter((g) => g.items.length > 0);
  const field = "w-full rounded-xl border border-gold-500/25 bg-cream-50 px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-gold-500";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-gold-600">Menu</p>
          <h1 className="mt-1 font-display text-3xl font-normal text-espresso-950">เมนู & สินค้า</h1>
          <p className="mt-1 text-sm font-light text-ink-500">{products.length} รายการในฐานข้อมูล</p>
        </div>
        {ingredientCount === 0 && (
          <button
            onClick={seedIngredients}
            disabled={seeding}
            className="rounded-full bg-gold-600 px-5 py-2 text-sm font-medium text-espresso-950 shadow-sm transition-colors hover:bg-gold-500 disabled:opacity-50"
          >
            {seeding ? "กำลังเติม…" : "⚡ เติมวัตถุดิบ 53 รายการ (ครั้งเดียว)"}
          </button>
        )}
      </div>
      {msg && <p className="text-sm text-gold-600">{msg}</p>}

      {/* editor */}
      <form onSubmit={save} className="rounded-2xl border border-gold-500/25 bg-cream-50 p-5">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-medium text-espresso-950">
            {editing ? "แก้ไขเมนู" : "เพิ่มเมนูใหม่"}
          </h2>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setDraft(emptyDraft(categories[0]?.id));
              }}
              className="text-xs text-ink-500 hover:text-espresso-950"
            >
              ยกเลิก
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-widest text-gold-600">ชื่อเมนู</span>
            <input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={field} />
          </label>
          <label className="space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-widest text-gold-600">หมวด</span>
            <select value={draft.categoryId} onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })} className={field}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-widest text-gold-600">ประเภท</span>
            <select
              value={draft.type}
              onChange={(e) => setDraft({ ...draft, type: e.target.value as Draft["type"] })}
              className={field}
            >
              <option value="INGREDIENT">วัตถุดิบ (INGREDIENT)</option>
              <option value="FIXED_SET">ชุดสำเร็จ (FIXED_SET)</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-widest text-gold-600">ราคา (฿)</span>
            <input required type="number" min={0} step="0.01" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} className={field} />
          </label>
          <label className="space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-widest text-gold-600">หน่วย</span>
            <input required value={draft.unit} onChange={(e) => setDraft({ ...draft, unit: e.target.value })} className={field} />
          </label>
          <label className="space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-widest text-gold-600">สต็อก</span>
            <input type="number" min={0} value={draft.stock} onChange={(e) => setDraft({ ...draft, stock: e.target.value })} className={field} />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-gold-600">รูป (URL หรือ /dishes/x.png)</span>
            <input value={draft.imageUrl} onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })} className={field} />
          </label>
          <label className="space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-widest text-gold-600">คำอธิบาย</span>
            <input value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className={field} />
          </label>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-espresso-950">
            <input
              type="checkbox"
              checked={draft.isAvailable}
              onChange={(e) => setDraft({ ...draft, isAvailable: e.target.checked })}
              className="h-4 w-4 accent-[#C8A24C]"
            />
            เปิดขาย
          </label>
          <button
            disabled={busy}
            className="rounded-full bg-espresso-950 px-6 py-2 text-sm font-medium text-gold-300 transition-colors hover:bg-espresso-800 disabled:opacity-40"
          >
            {busy ? "กำลังบันทึก…" : editing ? "บันทึกการแก้ไข" : "เพิ่มเมนู"}
          </button>
        </div>
      </form>

      {/* type filter */}
      <div className="flex gap-1">
        {(["ALL", "FIXED_SET", "INGREDIENT"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm transition-colors",
              filter === f ? "bg-espresso-950 font-medium text-gold-300" : "border border-gold-500/30 text-ink-500 hover:bg-cream-100"
            )}
          >
            {f === "ALL" ? "ทั้งหมด" : f === "FIXED_SET" ? "ชุดสำเร็จ" : "วัตถุดิบ"}
          </button>
        ))}
      </div>

      {/* one section per category, so the menu reads as departments, not one flat list */}
      <div className="space-y-6">
        {grouped.map(({ category, items }) => (
          <section key={category.id} className="overflow-hidden rounded-2xl border border-gold-500/20 bg-cream-50">
            <div className="flex items-baseline justify-between border-b border-gold-500/20 bg-cream-100/60 px-5 py-3">
              <h3 className="font-display text-lg font-medium text-espresso-950">{category.name}</h3>
              <span className="font-mono text-[11px] uppercase tracking-widest text-gold-600">{items.length} รายการ</span>
            </div>
            <div className="overflow-x-auto">
            <table className="w-full min-w-[42rem] text-left">
              <thead>
                <tr className="border-b border-gold-500/10 font-mono text-[10px] uppercase tracking-widest text-ink-500">
                  <th className="px-5 py-2 font-normal">เมนู</th>
                  <th className="px-5 py-2 text-right font-normal">ราคา</th>
                  <th className="px-5 py-2 text-right font-normal">สต็อก</th>
                  <th className="px-5 py-2 text-right font-normal">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p.id} className={cn("border-b border-gold-500/10 last:border-0", !p.isAvailable && "opacity-50")}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-cream-200">
                          {p.imageUrl ? (
                            <Image src={p.imageUrl} alt="" fill sizes="40px" className="object-cover" />
                          ) : (
                            <span className="font-display text-sm text-ink-300">{p.name.slice(0, 1)}</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-espresso-950">{p.name}</p>
                          <p className="font-mono text-[10px] text-ink-500">
                            {p.type === "FIXED_SET" ? "ชุดสำเร็จ" : "วัตถุดิบ"} · /{p.unit}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-sm text-gold-600">{formatBaht(p.price)}</td>
                    <td className="px-5 py-3 text-right font-mono text-sm text-espresso-950">{p.stock}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2 text-xs">
                        <button onClick={() => edit(p)} className="rounded-full border border-gold-500/30 px-3 py-1 text-espresso-950 hover:bg-cream-100">
                          แก้ไข
                        </button>
                        <button onClick={() => toggle(p)} className="rounded-full border border-gold-500/30 px-3 py-1 text-ink-500 hover:bg-cream-100">
                          {p.isAvailable ? "ปิดขาย" : "เปิดขาย"}
                        </button>
                        <button onClick={() => remove(p)} className="rounded-full border border-copper-500/40 px-3 py-1 text-copper-500 hover:bg-copper-500/10">
                          ลบ
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </section>
        ))}
        {grouped.length === 0 && <p className="text-sm font-light text-ink-500">ไม่พบรายการ</p>}
      </div>
    </div>
  );
}
