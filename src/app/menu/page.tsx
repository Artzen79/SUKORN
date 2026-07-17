import type { Metadata } from "next";
import { MENU, type MenuItem } from "@/lib/menu-data";
import { Reveal } from "@/components/shop/Reveal";

export const metadata: Metadata = {
  title: "เมนูทั้งหมด · Sukorn Nonma",
  description: "เมนูบุฟเฟต์หมูกระทะและชาบู — เนื้อสไลด์ ทะเลสด ลูกชิ้น ผัก น้ำจิ้ม เครื่องดื่ม ของหวาน",
};

const TAG_LABEL: Record<NonNullable<MenuItem["tag"]>, string> = {
  signature: "ซิกเนเจอร์",
  premium: "พรีเมียม",
  popular: "ยอดฮิต",
};

function Tag({ tag }: { tag: NonNullable<MenuItem["tag"]> }) {
  return (
    <span className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-full border border-gold-500/40 px-2 py-0.5 align-middle font-body text-[10px] font-medium tracking-wide text-gold-600">
      ✦ {TAG_LABEL[tag]}
    </span>
  );
}

export default function MenuPage() {
  return (
    <div className="pb-8">
      {/* header */}
      <section className="grain relative left-1/2 right-1/2 -mx-[50vw] -mt-16 w-screen overflow-hidden bg-espresso-950 px-4 pb-20 pt-28 text-center">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(200,162,76,0.14),transparent_65%)]"
        />
        <p className="animate-fade-up font-mono text-[11px] uppercase tracking-[0.5em] text-gold-500">
          The Full Menu
        </p>
        <h1 className="animate-fade-up mt-4 font-display text-5xl font-light text-cream-50 [animation-delay:0.15s] sm:text-7xl">
          เมนู<span className="shimmer-gold animate-shimmer bg-clip-text italic">ทั้งหมด</span>
        </h1>
        <div aria-hidden className="rule-gold animate-fade-up mx-auto mt-7 w-32 [animation-delay:0.3s]" />
      </section>

      {/* sticky category nav */}
      <nav className="sticky top-[65px] z-30 -mx-4 mb-14 border-b border-gold-500/20 bg-cream-100/85 px-4 backdrop-blur-md sm:-mx-6 sm:px-6">
        <ul className="flex gap-1 overflow-x-auto py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {MENU.map((cat) => (
            <li key={cat.id} className="shrink-0">
              <a
                href={`#${cat.id}`}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium text-ink-500 transition-colors hover:bg-espresso-950 hover:text-gold-300"
              >
                <span className="font-mono text-[11px] text-gold-600">{cat.no}</span>
                {cat.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* categories */}
      <div className="space-y-24">
        {MENU.map((cat) => (
          <section key={cat.id} id={cat.id} className="scroll-mt-32">
            <Reveal className="relative mb-8">
              <span
                aria-hidden
                className="absolute -top-8 left-0 select-none font-display text-8xl font-bold leading-none text-transparent [-webkit-text-stroke:1px_theme(colors.gold.500/0.22)] sm:-top-6 sm:text-9xl"
              >
                {cat.no}
              </span>
              <div className="relative pt-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-gold-600">{cat.label}</p>
                <h2 className="mt-2 font-display text-4xl font-normal text-espresso-950 sm:text-5xl">{cat.title}</h2>
                <div aria-hidden className="rule-gold mt-5 w-full max-w-xl" />
              </div>
            </Reveal>

            <div className="space-y-10">
              {cat.groups.map((group, gi) => {
                const descriptive = group.items.some((it) => it.note);
                return (
                  <Reveal key={gi} delay={gi * 60}>
                    {group.title && (
                      <h3 className="mb-4 font-display text-lg font-medium text-copper-500">{group.title}</h3>
                    )}
                    {descriptive ? (
                      <ul className="grid gap-x-12 gap-y-1 sm:grid-cols-2">
                        {group.items.map((it) => (
                          <li
                            key={it.name}
                            className="group flex items-baseline justify-between gap-3 border-b border-gold-500/15 py-3.5 transition-colors hover:border-gold-500/50"
                          >
                            <div className="min-w-0">
                              <span className="font-display text-lg font-medium text-espresso-950">{it.name}</span>
                              {it.tag && <Tag tag={it.tag} />}
                              {it.note && (
                                <p className="mt-0.5 text-sm font-light leading-snug text-ink-500">{it.note}</p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <ul className="flex flex-wrap gap-2.5">
                        {group.items.map((it) => (
                          <li
                            key={it.name}
                            className="rounded-full border border-gold-500/25 bg-cream-50 px-4 py-2 font-body text-sm text-espresso-950 transition-colors hover:border-gold-500/60 hover:bg-cream-200"
                          >
                            {it.name}
                            {it.note && <span className="ml-1.5 text-xs font-light text-ink-500">· {it.note}</span>}
                            {it.tag && <Tag tag={it.tag} />}
                          </li>
                        ))}
                      </ul>
                    )}
                  </Reveal>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
