"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatBaht } from "@/lib/utils";
import { SETS, SET_VISUAL, CATEGORY_META } from "@/lib/sets-data";
import { DISH_IMAGES } from "@/lib/dish-images";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Maximalist full-screen scroll story over the real combo sets: each set fills
 *  the viewport (AI photo or gradient poster), zooms + blurs through the next,
 *  behind a spinning seal, a giant outline index, and a running wordmark. */
export function HeroShowcase() {
  const items = SETS;
  const wrapRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const total = el.offsetHeight - window.innerHeight;
        setProgress(total > 0 ? clamp(-rect.top / total, 0, 1) : 0);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  if (items.length === 0) return null;

  const active = progress * (items.length - 1);
  const idx = clamp(Math.round(active), 0, items.length - 1);

  return (
    <div
      ref={wrapRef}
      style={{ height: `${items.length * 100}vh` }}
      className="relative left-1/2 right-1/2 -mx-[50vw] -mb-8 -mt-16 w-screen"
    >
      <div className="grain sticky top-0 h-screen w-full overflow-hidden bg-espresso-950">
        {/* full-bleed set panels */}
        {items.map((set, i) => {
          const off = i - active;
          const abs = Math.abs(off);
          const visual = SET_VISUAL[set.category];
          const image = set.image ?? DISH_IMAGES[set.id];
          return (
            <div
              key={set.id}
              className="absolute inset-0"
              style={{ opacity: clamp(1 - abs, 0, 1), zIndex: Math.round((1 - Math.min(abs, 1)) * 40) }}
            >
              <div
                className="absolute inset-0"
                style={{
                  transform: `scale(${1.05 + abs * 0.28}) translateY(${off * 8}vh) rotate(${off * 1.5}deg)`,
                  filter: `blur(${abs * 12}px) brightness(${1.02 - abs * 0.35}) saturate(1.1) contrast(1.05)`,
                  background: image ? undefined : visual.gradient,
                }}
              >
                {image ? (
                  <Image src={image} alt={set.name} fill priority={i === 0} sizes="100vw" className="object-cover" />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center text-[40vh] opacity-25 blur-[1px]">
                    {visual.emoji}
                  </span>
                )}
              </div>
              {/* legibility: dark bottom for the caption, soft top for the brand, clear middle for the food */}
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-espresso-950 via-espresso-950/15 to-transparent" />
              <div aria-hidden className="absolute inset-x-0 top-0 h-2/5 bg-gradient-to-b from-espresso-950/65 to-transparent" />
            </div>
          );
        })}

        {/* running wordmark marquee */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[26%] z-[45] flex select-none overflow-hidden opacity-[0.12] mix-blend-overlay">
          <div className="flex w-max animate-marquee whitespace-nowrap">
            {[0, 1].map((c) => (
              <span key={c} className="font-display text-[15vw] font-bold uppercase italic leading-none text-cream-50">
                SUKORN&nbsp;NONMA&nbsp;·&nbsp;SUKORN&nbsp;NONMA&nbsp;·&nbsp;
              </span>
            ))}
          </div>
        </div>

        {/* giant outline index */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-4 top-1/2 z-[46] -translate-y-1/2 font-display font-bold leading-none text-transparent sm:right-4"
          style={{
            fontSize: "52vh",
            WebkitTextStroke: "2px rgba(217,184,106,0.35)",
            transform: `translateY(-50%) translateX(${(active - idx) * 40}px)`,
          }}
        >
          {idx + 1}
        </div>

        {/* kinetic caption */}
        <div className="pointer-events-none absolute inset-0 z-[60]">
          {items.map((set, i) => {
            const off = i - active;
            const abs = Math.abs(off);
            const cat = CATEGORY_META[set.category];
            return (
              <div
                key={set.id}
                className="absolute bottom-[18vh] left-6 right-6 sm:left-16 sm:right-24"
                style={{
                  opacity: clamp(1 - abs * 1.7, 0, 1),
                  transform: `translateY(${off * 110}px)`,
                }}
              >
                <p className="mb-4 font-mono text-xs uppercase tracking-[0.5em] text-gold-400">
                  {String(i + 1).padStart(2, "0")} — {cat.th} · Size {set.size}
                </p>
                <h2 className="max-w-4xl font-display text-4xl font-light leading-[1.08] text-cream-50 drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)] sm:text-7xl">
                  {set.name}
                </h2>
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <span className="h-[2px] w-16 bg-gold-400 sm:w-24" />
                  <span className="font-mono text-2xl font-medium text-gold-300 sm:text-3xl">
                    {formatBaht(set.priceMin)} – {formatBaht(set.priceMax)}
                  </span>
                  <span className="font-body text-sm font-light text-cream-200/70">{set.serves}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* gold corner brackets */}
        <div aria-hidden className="pointer-events-none absolute inset-5 z-[55] sm:inset-8">
          <span className="absolute left-0 top-0 h-10 w-10 border-l-2 border-t-2 border-gold-500/70" />
          <span className="absolute right-0 top-0 h-10 w-10 border-r-2 border-t-2 border-gold-500/70" />
          <span className="absolute bottom-0 left-0 h-10 w-10 border-b-2 border-l-2 border-gold-500/70" />
          <span className="absolute bottom-0 right-0 h-10 w-10 border-b-2 border-r-2 border-gold-500/70" />
        </div>

        {/* brand — english (compact, top zone, fades on scroll) */}
        <div
          className="pointer-events-none absolute inset-x-0 top-[9vh] z-[70] text-center"
          style={{ opacity: clamp(1 - active * 1.6, 0, 1), transform: `translateY(${active * -40}px)` }}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.7em] text-gold-500">Charcoal Grill & Hotpot</p>
          <h1 className="mt-3 font-display text-6xl font-light uppercase leading-none tracking-tight text-cream-50 drop-shadow-[0_2px_16px_rgba(0,0,0,0.6)] sm:text-9xl">
            Sukorn<span className="shimmer-gold animate-shimmer bg-clip-text italic"> Nonma</span>
          </h1>
        </div>

        {/* spinning seal */}
        <div className="absolute bottom-[16vh] right-6 z-[65] h-28 w-28 sm:right-16 sm:h-36 sm:w-36">
          <svg viewBox="0 0 200 200" className="h-full w-full animate-[spin_16s_linear_infinite]">
            <defs>
              <path id="seal" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0" />
            </defs>
            <text className="fill-gold-400 font-mono text-[14px] uppercase" style={{ letterSpacing: "0.22em" }}>
              <textPath href="#seal">· ORDER NOW · SUKORN NONMA · GRILL & HOTPOT </textPath>
            </text>
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-display text-3xl text-gold-300">↓</span>
        </div>

        {/* progress rail */}
        <div className="absolute left-6 top-1/2 z-[70] hidden -translate-y-1/2 space-y-2.5 sm:block">
          {items.map((set, i) => (
            <span
              key={set.id}
              className="block h-6 w-[3px] rounded-full transition-all duration-300"
              style={{
                background: i === idx ? "#D9B86A" : "rgba(244,237,224,0.25)",
                transform: i === idx ? "scaleY(1.5)" : "scaleY(1)",
              }}
            />
          ))}
        </div>

        {/* enter-the-shop CTA — fades in on the last panel */}
        <Link
          href="/shop"
          className="absolute bottom-[9vh] left-1/2 z-[80] -translate-x-1/2 whitespace-nowrap rounded-full bg-gold-500 px-8 py-3 font-display text-lg text-espresso-950 shadow-[0_10px_30px_-8px_rgba(200,162,76,0.6)] transition-colors hover:bg-gold-400"
          style={{ opacity: clamp(active - 4, 0, 1), pointerEvents: active > 4.5 ? "auto" : "none" }}
        >
          เข้าสู่ร้าน · เลือกเซ็ต →
        </Link>
      </div>
    </div>
  );
}
