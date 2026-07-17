"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/components/AuthShell";

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.1 0 24 0 14.6 0 6.5 5.4 2.5 13.2l7.9 6.1C12.3 13.3 17.6 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.1 5.3-4.6 7l7.1 5.5c4.1-3.8 6.5-9.4 6.5-16z" />
      <path fill="#FBBC05" d="M10.4 28.3c-.5-1.4-.8-2.9-.8-4.3s.3-3 .8-4.3l-7.9-6.1C.9 16.7 0 20.2 0 24s.9 7.3 2.5 10.4l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.1 0 11.3-2 15-5.5l-7.1-5.5c-2 1.4-4.6 2.2-7.9 2.2-6.4 0-11.7-3.8-13.6-9.3l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

function LoginForm() {
  const router = useRouter();
  const callbackUrl = useSearchParams().get("callbackUrl") ?? "/shop";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await signIn("credentials", { email, password, redirect: false });
    setBusy(false);
    if (res?.error) {
      setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  };

  return (
    <AuthShell>
      <div className="rounded-3xl border border-gold-500/25 bg-cream-50 p-8 shadow-[0_24px_60px_-30px_rgba(20,16,25,0.4)]">
        <div className="text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-gold-600">Sukorn Nonma</p>
          <h1 className="mt-2 font-display text-3xl font-normal text-espresso-950">เข้าสู่ระบบ</h1>
          <p className="mt-1 text-sm font-light text-ink-500">เข้าสู่ระบบเพื่อสั่งอาหารและติดตามออร์เดอร์</p>
        </div>

        <button
          onClick={() => signIn("google", { callbackUrl })}
          className="mt-7 flex w-full items-center justify-center gap-3 rounded-full border border-charcoal-950/15 bg-white py-3 font-body text-sm font-medium text-espresso-950 shadow-sm transition-all hover:border-gold-500/50 hover:shadow-md"
        >
          <GoogleMark />
          เข้าสู่ระบบด้วย Google
        </button>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-gold-500/20" />
          <span className="font-mono text-[11px] uppercase tracking-widest text-ink-500">หรือ</span>
          <span className="h-px flex-1 bg-gold-500/20" />
        </div>

        <form onSubmit={submit} className="space-y-3">
          <input
            type="email"
            required
            placeholder="อีเมล"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-gold-500/25 bg-cream-100 px-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-gold-500"
          />
          <input
            type="password"
            required
            placeholder="รหัสผ่าน"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-gold-500/25 bg-cream-100 px-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-gold-500"
          />
          {error && <p className="text-sm text-copper-500">{error}</p>}
          <Button type="submit" disabled={busy} className="w-full py-3">
            {busy ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm font-light text-ink-500">
          ยังไม่มีบัญชี?{" "}
          <Link href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="font-medium text-gold-600 hover:text-gold-500">
            สมัครสมาชิก
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
