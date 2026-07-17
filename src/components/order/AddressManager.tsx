"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AddressForm, type AddressPayload } from "@/components/order/AddressForm";
import { cn } from "@/lib/utils";

export type Address = AddressPayload & { id: string };

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  if (!mounted) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-espresso-950/70 backdrop-blur-sm" onClick={onClose} />
      <div className="no-scrollbar relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-gold-500/30 bg-cream-50 p-6 shadow-2xl">
        {children}
      </div>
    </div>,
    document.body
  );
}

/** Full address CRUD + picker, used by checkout. Selecting calls onSelect with
 *  the chosen address id; the list refreshes itself after add/edit/delete. */
export function AddressManager({ selectedId, onSelect }: { selectedId: string; onSelect: (id: string) => void }) {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [open, setOpen] = useState<"new" | Address | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () =>
    fetch("/api/users/me/addresses")
      .then((r) => r.json())
      .then((d) => {
        const list: Address[] = d.addresses ?? [];
        setAddresses(list);
        setLoading(false);
        if (!selectedId && list.length > 0) {
          onSelect((list.find((a) => a.isDefault) ?? list[0]).id);
        }
      });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const remove = async (id: string) => {
    if (!confirm("ลบที่อยู่นี้?")) return;
    await fetch(`/api/users/me/addresses/${id}`, { method: "DELETE" });
    if (selectedId === id) onSelect("");
    load();
  };

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-600">ที่อยู่จัดส่ง</p>
        <button type="button" onClick={() => setOpen("new")} className="text-xs font-medium text-gold-600 hover:text-gold-500">
          + เพิ่มที่อยู่ใหม่
        </button>
      </div>

      {loading && <p className="mt-3 text-sm font-light text-ink-500">กำลังโหลด…</p>}
      {!loading && addresses.length === 0 && (
        <p className="mt-3 text-sm font-light text-ink-500">ยังไม่มีที่อยู่จัดส่ง — เพิ่มที่อยู่แรกของคุณ</p>
      )}

      <div className="mt-3 space-y-2">
        {addresses.map((a) => (
          <label
            key={a.id}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors",
              selectedId === a.id ? "border-gold-500 bg-gold-500/10" : "border-gold-500/20 bg-cream-50 hover:border-gold-500/50"
            )}
          >
            <input
              type="radio"
              name="address"
              checked={selectedId === a.id}
              onChange={() => onSelect(a.id)}
              className="mt-1 h-4 w-4 accent-[#C8A24C]"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="font-display font-medium text-espresso-950">{a.label}</p>
                {a.isDefault && <span className="rounded-full bg-espresso-950 px-2 py-0.5 font-mono text-[9px] text-gold-300">หลัก</span>}
                {(a.lat == null || a.lng == null) && (
                  <span className="rounded-full bg-copper-500/15 px-2 py-0.5 font-mono text-[9px] text-copper-500">ยังไม่ปักหมุด</span>
                )}
              </div>
              <p className="text-sm text-ink-500">
                {a.recipientName} · {a.phone}
              </p>
              <p className="text-sm text-ink-500">
                {a.addressLine} ต.{a.subDistrict} อ.{a.district} จ.{a.province} {a.postalCode}
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setOpen(a);
              }}
              className="shrink-0 text-xs text-gold-600 hover:text-gold-500"
            >
              แก้ไข
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                remove(a.id);
              }}
              className="shrink-0 text-xs text-copper-500 hover:text-copper-600"
            >
              ลบ
            </button>
          </label>
        ))}
      </div>

      {open && (
        <Modal onClose={() => setOpen(null)}>
          <h3 className="mb-4 font-display text-2xl font-medium text-espresso-950">
            {open === "new" ? "เพิ่มที่อยู่ใหม่" : "แก้ไขที่อยู่"}
          </h3>
          <AddressForm
            initial={open === "new" ? undefined : open}
            onCancel={() => setOpen(null)}
            onSaved={() => {
              setOpen(null);
              load();
            }}
          />
        </Modal>
      )}
    </div>
  );
}
