"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";

/** Name pill that opens a small dropdown (order history, sign out) instead of
 *  spelling every action out inline in the header — that read as one run-on row. */
export function UserMenu({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-full border border-gold-500/30 px-3.5 py-1.5 text-sm font-medium text-espresso-950 transition-colors hover:bg-cream-200"
      >
        <span className="max-w-[7rem] truncate">{name}</span>
        <span className={`text-[10px] text-gold-600 transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full z-20 mt-2 w-48 overflow-hidden rounded-xl border border-gold-500/25 bg-cream-50 shadow-xl">
          <Link
            href="/orders"
            onClick={() => setOpen(false)}
            className="block px-4 py-2.5 text-sm text-espresso-950 transition-colors hover:bg-cream-100"
          >
            ออเดอร์ของฉัน
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="block w-full border-t border-gold-500/15 px-4 py-2.5 text-left text-sm text-copper-500 transition-colors hover:bg-copper-500/10"
          >
            ออกจากระบบ
          </button>
        </div>
      )}
    </div>
  );
}
