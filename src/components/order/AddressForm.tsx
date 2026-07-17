"use client";

import { useState } from "react";
import { LocationPicker } from "@/components/order/LocationPicker";
import { Button } from "@/components/ui/button";

export type AddressPayload = {
  label: string;
  recipientName: string;
  phone: string;
  addressLine: string;
  subDistrict: string;
  district: string;
  province: string;
  postalCode: string;
  lat?: number;
  lng?: number;
  isDefault?: boolean;
};

const field = "w-full rounded-xl border border-gold-500/25 bg-cream-50 px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-gold-500";
const label = "font-mono text-[10px] uppercase tracking-widest text-gold-600";

export function AddressForm({
  initial,
  onSaved,
  onCancel,
}: {
  initial?: Partial<AddressPayload> & { id?: string };
  onSaved: () => void;
  onCancel?: () => void;
}) {
  const [form, setForm] = useState<AddressPayload>({
    label: initial?.label ?? "บ้าน",
    recipientName: initial?.recipientName ?? "",
    phone: initial?.phone ?? "",
    addressLine: initial?.addressLine ?? "",
    subDistrict: initial?.subDistrict ?? "",
    district: initial?.district ?? "",
    province: initial?.province ?? "",
    postalCode: initial?.postalCode ?? "",
    lat: initial?.lat,
    lng: initial?.lng,
    isDefault: initial?.isDefault ?? false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = <K extends keyof AddressPayload>(k: K, v: AddressPayload[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.lat == null || form.lng == null) {
      setError("กรุณาปักหมุดตำแหน่งจัดส่งบนแผนที่");
      return;
    }
    setBusy(true);
    setError("");
    const res = await fetch(initial?.id ? `/api/users/me/addresses/${initial.id}` : "/api/users/me/addresses", {
      method: initial?.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(typeof data.error === "string" ? data.error : "บันทึกที่อยู่ไม่สำเร็จ");
      return;
    }
    onSaved();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1">
          <span className={label}>ป้ายกำกับ</span>
          <input required value={form.label} onChange={(e) => set("label", e.target.value)} placeholder="บ้าน / ที่ทำงาน" className={field} />
        </label>
        <label className="space-y-1">
          <span className={label}>ชื่อผู้รับ</span>
          <input required value={form.recipientName} onChange={(e) => set("recipientName", e.target.value)} className={field} />
        </label>
        <label className="space-y-1 sm:col-span-2">
          <span className={label}>เบอร์โทร</span>
          <input required value={form.phone} onChange={(e) => set("phone", e.target.value)} className={field} />
        </label>
        <label className="space-y-1 sm:col-span-2">
          <span className={label}>ที่อยู่ (บ้านเลขที่ / ถนน / ซอย)</span>
          <input required value={form.addressLine} onChange={(e) => set("addressLine", e.target.value)} className={field} />
        </label>
        <label className="space-y-1">
          <span className={label}>ตำบล/แขวง</span>
          <input required value={form.subDistrict} onChange={(e) => set("subDistrict", e.target.value)} className={field} />
        </label>
        <label className="space-y-1">
          <span className={label}>อำเภอ/เขต</span>
          <input required value={form.district} onChange={(e) => set("district", e.target.value)} className={field} />
        </label>
        <label className="space-y-1">
          <span className={label}>จังหวัด</span>
          <input required value={form.province} onChange={(e) => set("province", e.target.value)} className={field} />
        </label>
        <label className="space-y-1">
          <span className={label}>รหัสไปรษณีย์</span>
          <input required value={form.postalCode} onChange={(e) => set("postalCode", e.target.value)} maxLength={5} className={field} />
        </label>
      </div>

      <LocationPicker
        value={form.lat != null && form.lng != null ? { lat: form.lat, lng: form.lng } : null}
        onChange={(v) => setForm((f) => ({ ...f, lat: v.lat, lng: v.lng }))}
      />

      <label className="flex items-center gap-2 text-sm text-espresso-950">
        <input type="checkbox" checked={form.isDefault} onChange={(e) => set("isDefault", e.target.checked)} className="h-4 w-4 accent-[#C8A24C]" />
        ตั้งเป็นที่อยู่หลัก
      </label>

      {error && <p className="text-sm text-copper-500">{error}</p>}

      <div className="flex gap-2">
        <Button disabled={busy} type="submit" className="flex-1">
          {busy ? "กำลังบันทึก…" : initial?.id ? "บันทึกการแก้ไข" : "เพิ่มที่อยู่"}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            ยกเลิก
          </Button>
        )}
      </div>
    </form>
  );
}
