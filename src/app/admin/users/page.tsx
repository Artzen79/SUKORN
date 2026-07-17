"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import { ROLES, ROLE_LABEL, isSuperAdmin, type RoleName } from "@/lib/roles";

type AdminUser = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  role: RoleName;
  points: number;
  createdAt: string;
  isSuperAdmin: boolean;
  _count: { orders: number };
};

export default function AdminUsersPage() {
  const { data: session } = useSession();
  const iAmSuper = isSuperAdmin(session?.user?.email);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  const load = (query = "") =>
    fetch(`/api/admin/users${query ? `?q=${encodeURIComponent(query)}` : ""}`)
      .then((r) => r.json())
      .then((d) => setUsers(d.users ?? []));

  useEffect(() => {
    load();
  }, []);

  const setRole = async (u: AdminUser, role: RoleName) => {
    setBusy(u.id);
    setMsg("");
    const res = await fetch(`/api/admin/users/${u.id}/role`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) {
      setMsg(data.error ?? "เปลี่ยนสิทธิ์ไม่สำเร็จ");
      return;
    }
    setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, role } : x)));
    setMsg(`อัปเดต ${u.name ?? u.email} → ${ROLE_LABEL[role]}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-gold-600">Users</p>
        <h1 className="mt-1 font-display text-3xl font-normal text-espresso-950">ผู้ใช้ & สิทธิ์</h1>
        <p className="mt-1 text-sm font-light text-ink-500">
          {iAmSuper
            ? "คุณเป็น super admin — ให้/ถอนสิทธิ์แอดมินได้"
            : "แอดมินตั้งได้เฉพาะ ลูกค้า / ไรเดอร์ (สิทธิ์แอดมินเฉพาะ super admin)"}
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          load(q);
        }}
        className="flex gap-2"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ค้นหาชื่อ / อีเมล / เบอร์"
          className="flex-1 rounded-xl border border-gold-500/25 bg-cream-50 px-4 py-2 text-sm focus-visible:outline-2 focus-visible:outline-gold-500"
        />
        <button className="rounded-xl border border-gold-500/40 px-4 py-2 text-sm text-espresso-950 hover:bg-cream-100">
          ค้นหา
        </button>
      </form>

      {msg && <p className="text-sm text-gold-600">{msg}</p>}

      <div className="overflow-x-auto rounded-2xl border border-gold-500/20 bg-cream-50">
        <table className="w-full min-w-[46rem] text-left">
          <thead>
            <tr className="border-b border-gold-500/20 font-mono text-[11px] uppercase tracking-widest text-gold-600">
              <th className="px-5 py-3 font-normal">ผู้ใช้</th>
              <th className="px-5 py-3 text-right font-normal">ออร์เดอร์</th>
              <th className="px-5 py-3 text-right font-normal">แต้ม</th>
              <th className="px-5 py-3 font-normal">สิทธิ์</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-gold-500/10 last:border-0">
                <td className="px-5 py-3">
                  <p className="font-medium text-espresso-950">
                    {u.name ?? "—"}
                    {u.isSuperAdmin && <span className="ml-2 font-mono text-[10px] text-gold-600">★ SUPER</span>}
                  </p>
                  <p className="font-mono text-xs text-ink-500">{u.email}</p>
                  {u.phone && <p className="font-mono text-[10px] text-ink-500">{u.phone}</p>}
                </td>
                <td className="px-5 py-3 text-right font-mono text-sm text-espresso-950">{u._count.orders}</td>
                <td className="px-5 py-3 text-right font-mono text-sm text-espresso-950">{u.points}</td>
                <td className="px-5 py-3">
                  <div className="flex gap-1">
                    {ROLES.map((r) => {
                      const active = u.role === r;
                      // super admin row is frozen; ADMIN toggles need super admin
                      const locked = u.isSuperAdmin || ((r === "ADMIN" || u.role === "ADMIN") && !iAmSuper);
                      return (
                        <button
                          key={r}
                          disabled={active || locked || busy === u.id}
                          onClick={() => setRole(u, r)}
                          title={locked ? "ต้องเป็น super admin" : undefined}
                          className={cn(
                            "rounded-full px-3 py-1 text-xs transition-colors",
                            active
                              ? "bg-espresso-950 font-medium text-gold-300"
                              : "border border-gold-500/30 text-ink-500 hover:bg-cream-100 hover:text-espresso-950",
                            locked && !active && "cursor-not-allowed opacity-30 hover:bg-transparent"
                          )}
                        >
                          {ROLE_LABEL[r]}
                        </button>
                      );
                    })}
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-4 text-sm font-light text-ink-500">
                  ไม่พบผู้ใช้
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
