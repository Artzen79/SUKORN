import Link from "next/link";
import { auth } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/roles";
import { AdminNav } from "@/components/admin/AdminNav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const superAdmin = isSuperAdmin(session?.user?.email);

  return (
    <div className="grid gap-8 pt-4 lg:grid-cols-[14rem_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-20 lg:h-fit">
        <div className="rounded-2xl border border-gold-500/25 bg-cream-50 p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold-600">Admin</p>
          <p className="mt-1 truncate font-display text-lg font-medium text-espresso-950">
            {session?.user?.name ?? session?.user?.email}
          </p>
          <p className="mt-0.5 text-xs font-light text-ink-500">
            {superAdmin ? "★ Super admin" : "แอดมิน"}
          </p>
          <AdminNav />
          <Link href="/shop" className="mt-4 block text-xs font-light text-ink-500 hover:text-espresso-950">
            ← กลับหน้าร้าน
          </Link>
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
}
