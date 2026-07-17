"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "แดชบอร์ด", exact: true },
  { href: "/admin/orders", label: "ออร์เดอร์" },
  { href: "/admin/products", label: "เมนู & สินค้า" },
  { href: "/admin/users", label: "ผู้ใช้ & สิทธิ์" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="mt-5 space-y-1">
      {LINKS.map((l) => {
        const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              "block rounded-xl px-3 py-2 text-sm transition-colors",
              active ? "bg-espresso-950 font-medium text-gold-300" : "text-ink-500 hover:bg-cream-100 hover:text-espresso-950"
            )}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
