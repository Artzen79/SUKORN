# Agent rules — Sukorn Nonma

Read `README.md` for the map (structure, data files, domain rules). Don't re-derive it.
Long setup/troubleshooting: `docs/INSTALL.md` — open only when setup breaks.

## Before editing

- Content change (menu, price, options, nutrition, images)? Edit `src/lib/*-data.ts` or the
  `*-images.ts` map. Do NOT touch components.
- New overlay/modal/drawer? It MUST `createPortal(..., document.body)` — `Header` (backdrop-blur)
  and `Reveal` (will-change) are containing blocks for `position: fixed`.
- Reading cart? `useCartStore(s => s.x)` selectors only, and gate with `lib/use-mounted.ts`.

## Verify

```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:3100/shop   # expect 200
```

- One dev server on :3100. If a start logs `EADDRINUSE`, kill every node on :3100 and start one —
  a stale server serves mismatched bundles (dead clicks, missing CSS, hydration failure).
- IDE diagnostics fire mid-edit and are often stale. Trust a fresh compile / route check.
- Headless screenshot needs `--virtual-time-budget=6000`, else client fetches haven't resolved.
- Seed cart state via `/debug-cart` + a persistent `--user-data-dir` profile to test cart/summary.

## Don't

- Don't add deps for what a few lines do (no framer-motion, no chart lib — CSS + IntersectionObserver).
- Don't commit/push unless asked.
- Don't invent nutrition/price numbers silently — they live in `lib/nutrition.ts` as stated estimates.
- Don't start a second dev server "to check something".

## Style

Thai UI copy. Luxe gold-on-charcoal tokens (`espresso/gold/cream/copper/wine`). Thai display type
needs loose leading (`leading-[0.9]` collides on 2 lines). Respect `prefers-reduced-motion`.
