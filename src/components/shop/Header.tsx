"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useCartStore } from "@/store/cart-store";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { UserMenu } from "@/components/shop/UserMenu";
import { cn } from "@/lib/utils";
import { useMounted } from "@/lib/use-mounted";

export function Header() {
  const [cartOpen, setCartOpen] = useState(false);
  const [y, setY] = useState(0);
  const pathname = usePathname();
  const mounted = useMounted();
  const { data: session } = useSession();
  const count = useCartStore((s) => s.lines.reduce((n, l) => n + l.quantity, 0));

  useEffect(() => {
    const onScroll = () => setY(window.scrollY);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Full-bleed pages with their own layout — no top bar.
  void y;
  const hiddenOnHero = pathname === "/" || pathname === "/login" || pathname === "/register";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b border-gold-500/25 bg-cream-100/90 backdrop-blur-md transition-transform duration-500",
        hiddenOnHero && "-translate-y-full"
      )}
    >
      <div className="mx-auto flex max-w-[88rem] items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="group flex items-baseline gap-2 font-display text-2xl font-semibold uppercase tracking-wide text-espresso-950"
          >
            <span>Sukorn</span>
            <span className="italic text-gold-600 transition-colors group-hover:text-gold-500">Nonma</span>
          </Link>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          {mounted &&
            (session?.user ? (
              <div className="hidden items-center gap-3 sm:flex">
                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="rounded-full bg-espresso-950 px-3.5 py-1.5 text-xs font-medium tracking-wide text-gold-300 transition-colors hover:bg-espresso-800"
                  >
                    ★ แอดมิน
                  </Link>
                )}
                {session.user.role === "RIDER" && (
                  <Link
                    href="/rider/deliveries"
                    className="rounded-full bg-espresso-950 px-3.5 py-1.5 text-xs font-medium tracking-wide text-gold-300 transition-colors hover:bg-espresso-800"
                  >
                    งานส่ง
                  </Link>
                )}
                <UserMenu name={session.user.name ?? session.user.email ?? "บัญชีของฉัน"} />
              </div>
            ) : (
              <Link href="/login" className="text-sm font-medium text-ink-500 transition-colors hover:text-espresso-950">
                เข้าสู่ระบบ
              </Link>
            ))}
          <button
            onClick={() => setCartOpen(true)}
            className="relative rounded-full border border-gold-500/60 px-5 py-1.5 text-sm font-medium tracking-wide text-espresso-950 transition-all duration-300 hover:border-gold-500 hover:bg-espresso-950 hover:text-gold-300"
          >
            ตะกร้า
            {mounted && count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-gold-500 font-mono text-xs font-semibold text-espresso-950 ring-2 ring-cream-100">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </header>
  );
}
