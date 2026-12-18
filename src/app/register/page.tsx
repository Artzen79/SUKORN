"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/components/AuthShell";

function RegisterForm() {
  const router = useRouter();
  const callbackUrl = useSearchParams().get("callbackUrl") ?? "/shop";
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, phone: form.phone || undefined }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setBusy(false);
      const fieldMsg =
        data.error && typeof data.error === "object" && data.error.fieldErrors
          ? Object.values(data.error.fieldErrors as Record<string, string[] | undefined>)
              .flat()
              .find((m): m is string => typeof m === "string")
          : undefined;
      setError(typeof data.error === "string" ? data.error : fieldMsg ?? "สมัครสมาชิกไม่สำเร็จ");
      return;
    }
    const login = await signIn("credentials", { email: form.email, password: form.password, redirect: false });
    setBusy(false);
    if (login?.error) {
      router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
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
          <h1 className="mt-2 font-display text-3xl font-normal text-espresso-950">สมัครสมาชิก</h1>
          <p className="mt-1 text-sm font-light text-ink-500">สมัครด้วย Google ได้ทันที หรือกรอกข้อมูลด้านล่าง</p>
        </div>

        <button
          onClick={() => signIn("google", { callbackUrl })}
          className="mt-7 flex w-full items-center justify-center gap-3 rounded-full border border-charcoal-950/15 bg-white py-3 font-body text-sm font-medium text-espresso-950 shadow-sm transition-all hover:border-gold-500/50 hover:shadow-md"
        >
          สมัครด้วย Google
        </button>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-gold-500/20" />
          <span className="font-mono text-[11px] uppercase tracking-widest text-ink-500">หรือ</span>
          <span className="h-px flex-1 bg-gold-500/20" />
        </div>

        <form onSubmit={submit} className="space-y-3">
          <input required placeholder="ชื่อ" value={form.name} onChange={set("name")} className="w-full rounded-xl border border-gold-500/25 bg-cream-100 px-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-gold-500" />
          <input type="email" required placeholder="อีเมล" value={form.email} onChange={set("email")} className="w-full rounded-xl border border-gold-500/25 bg-cream-100 px-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-gold-500" />
          <input type="password" required placeholder="รหัสผ่าน (อย่างน้อย 8 ตัว)" value={form.password} onChange={set("password")} className="w-full rounded-xl border border-gold-500/25 bg-cream-100 px-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-gold-500" />
          <input placeholder="เบอร์โทร (ไม่บังคับ)" value={form.phone} onChange={set("phone")} className="w-full rounded-xl border border-gold-500/25 bg-cream-100 px-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-gold-500" />
          {error && <p className="text-sm text-copper-500">{error}</p>}
          <Button type="submit" disabled={busy} className="w-full py-3">
            {busy ? "กำลังสมัคร…" : "สมัครสมาชิก"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm font-light text-ink-500">
          มีบัญชีแล้ว?{" "}
          <Link href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="font-medium text-gold-600 hover:text-gold-500">
            เข้าสู่ระบบ
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  );
}
