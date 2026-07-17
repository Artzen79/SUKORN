"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { formatBaht } from "@/lib/utils";

const EXPIRY_SECONDS = 15 * 60;

function fmtClock(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export function PromptPayQR({ orderId }: { orderId: string }) {
  const [payload, setPayload] = useState<string | null>(null);
  const [amount, setAmount] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(EXPIRY_SECONDS);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/orders/${orderId}/promptpay`)
      .then((res) => res.json())
      .then((data) => {
        if (data.payload) {
          setPayload(data.payload);
          setAmount(data.amount);
        }
      });
  }, [orderId]);

  useEffect(() => {
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  if (!payload) return null;
  const expired = secondsLeft === 0;

  return (
    <div className="rounded-2xl border border-gold-500/25 bg-cream-50 p-6 text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-600">สแกนจ่ายผ่าน PromptPay</p>

      <div className={`mx-auto mt-4 w-fit rounded-2xl border-4 border-cream-50 bg-white p-3 shadow-lg transition-opacity ${expired ? "opacity-30" : ""}`}>
        <QRCodeSVG value={payload} size={200} />
      </div>

      <p className="mt-3 font-mono text-2xl font-medium text-gold-600">{formatBaht(amount)}</p>

      <p className={`mt-1 font-mono text-sm ${expired ? "text-copper-500" : "text-ink-500"}`}>
        {expired ? "QR หมดอายุ — รีเฟรชหน้าเพื่อสร้างใหม่" : `หมดอายุใน ${fmtClock(secondsLeft)}`}
      </p>

      <button
        type="button"
        onClick={() => {
          navigator.clipboard?.writeText(payload);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className="mt-3 text-xs font-medium text-gold-600 hover:text-gold-500"
      >
        {copied ? "คัดลอกแล้ว ✓" : "คัดลอกรหัส PromptPay"}
      </button>
    </div>
  );
}
