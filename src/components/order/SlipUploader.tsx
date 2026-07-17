"use client";

import { useState } from "react";
import Image from "next/image";

export function SlipUploader({ orderId, onUploaded }: { orderId: string; onUploaded: () => void }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const handleFile = async (file: File) => {
    setError("");
    setPreview(URL.createObjectURL(file));

    const formData = new FormData();
    formData.append("slip", file);

    setUploading(true);
    const res = await fetch(`/api/payments/${orderId}/slip`, { method: "POST", body: formData });
    setUploading(false);
    if (!res.ok) {
      setError("แนบสลิปไม่สำเร็จ ลองใหม่อีกครั้ง");
      return;
    }
    onUploaded();
  };

  return (
    <div className="rounded-2xl border border-gold-500/25 bg-cream-50 p-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-600">แนบสลิปโอนเงิน</p>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        className={`mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
          dragOver ? "border-gold-500 bg-gold-500/10" : "border-gold-500/30 hover:border-gold-500/60"
        }`}
      >
        {preview ? (
          <div className="relative h-40 w-full overflow-hidden rounded-lg">
            <Image src={preview} alt="สลิป" fill className="object-contain" />
          </div>
        ) : (
          <>
            <span className="text-2xl text-gold-500">⤒</span>
            <p className="text-sm text-espresso-950">ลากไฟล์มาวาง หรือแตะเพื่อเลือกรูป</p>
            <p className="text-xs font-light text-ink-500">รองรับ JPG, PNG — ไม่เกิน 5MB</p>
          </>
        )}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
      </label>

      {uploading && <p className="mt-2 text-xs font-light text-ink-500">กำลังอัปโหลด…</p>}
      {error && <p className="mt-2 text-xs text-copper-500">{error}</p>}
    </div>
  );
}
