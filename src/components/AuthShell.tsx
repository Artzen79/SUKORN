import Image from "next/image";

/** Full-height split layout for auth pages: dish photo + brand on the left,
 *  a vertically-centred form card on the right. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative left-1/2 right-1/2 -mx-[50vw] -mb-8 -mt-16 grid min-h-screen w-screen lg:grid-cols-2">
      {/* image side */}
      <div className="relative hidden overflow-hidden lg:block">
        <Image src="/dishes/mookata-m.png?v=2" alt="" fill sizes="50vw" className="object-cover" priority />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-espresso-950 via-espresso-950/45 to-espresso-950/70" />
        <div className="absolute bottom-14 left-14 right-14">
          <p className="font-mono text-[11px] uppercase tracking-[0.6em] text-gold-400">Charcoal Grill & Hotpot</p>
          <h2 className="mt-4 font-display text-6xl font-light uppercase leading-none text-cream-50">
            Sukorn<span className="italic text-gold-400"> Nonma</span>
          </h2>
          <p className="mt-5 max-w-sm font-body text-sm font-light leading-relaxed text-cream-200/75">
            สั่งหมูกระทะและชาบูจากถ่านจริง เข้าสู่ระบบเพื่อสั่งอาหารและติดตามออร์เดอร์ของคุณ
          </p>
        </div>
      </div>

      {/* form side */}
      <div className="flex items-center justify-center bg-cream-100 px-4 py-24 sm:px-8">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
