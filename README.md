# Sukorn Nonma (สุกรนอนมา)

Thai mookata/shabu delivery. Next.js 15 App Router + TS + Prisma/Postgres + NextAuth v5 + zustand + Tailwind.
Custom server (`server.ts`, tsx) hosts Next + socket.io.

## Run

```bash
docker start moo-pg && npm run dev    # http://localhost:3100
```

Only ONE dev server may hold :3100 — a second fails to bind and the stale one serves mismatched
bundles (dead clicks / no CSS / broken hydration). Kill all node on :3100, start one.

Scripts: `gen:images`, `prisma:migrate`, `prisma db seed`, `test` (pricing). Setup → `docs/INSTALL.md`.

## Structure

```
src/
  app/
    page.tsx              # home = full-screen 6-panel scroll hero ONLY (no header, CTA -> /shop)
    shop/                 # main store: ShopTabs (sets | custom | snacks | drinks | dessert)
    summary/              # order summary: weight + kcal + price, per-person meter
    menu/                 # static full menu, 10 categories
    login/ register/      # auth (Google + credentials), no header, AuthShell split layout
    checkout/ orders/[id]/ admin/orders/ rider/deliveries/
    debug-cart/           # TEMP: seeds cart + force-opens drawer (delete when done)
    api/                  # products, cart/quote, orders, payments, users/me, auth, admin, rider
  components/
    shop/                 # HeroShowcase, ShopTabs, SetShowcase, SetBuilder, AlaCarte,
                          # ItemOptionsModal, CartDrawer, Header, Reveal, ProductArt
    AuthShell.tsx  Providers.tsx  ui/button.tsx
  lib/                    # data + helpers (see Data files)
  store/cart-store.ts     # zustand + persist("moo-kratha-cart")
public/dishes/            # 6 set + 19 à la carte photos
public/ingredients/       # builder ingredient photos (drop files here)
```

## Data files (edit these, not components)

| File | Holds |
|---|---|
| `lib/sets-data.ts` | 6 combo sets + `setOptions()` (เตา ยืม/ซื้อ, เชื้อเพลิง, น้ำจิ้ม, ภาชนะ) |
| `lib/alacarte-data.ts` | snacks/drinks/dessert + per-item option groups |
| `lib/menu-data.ts` | static /menu content (10 categories) |
| `lib/nutrition.ts` | grams + kcal per productId (78 entries) + `lineNutrition()` |
| `lib/dish-images.ts` `lib/ala-images.ts` `lib/ingredient-images.ts` | id -> image path maps |
| `lib/category-images.ts` `components/shop/ProductArt.tsx` | category photos / line-icon fallback |

Ingredients live in the DB (`type=INGREDIENT`, id = Thai name, price is a **string**), not in a data file.

## Domain rules / gotchas

- **Fixed overlays must portal to `document.body`.** `Header` uses `backdrop-blur` and `Reveal` uses
  `will-change: transform` — both become containing blocks for `position: fixed`. CartDrawer and
  ItemOptionsModal already portal; any new overlay must too.
- **zustand: subscribe with selectors** (`useCartStore(s => s.lines)`). A whole-state destructure
  returned a stale snapshot after persist rehydrate (total showed, items didn't).
- **Persisted cart + SSR**: gate cart values behind `lib/use-mounted.ts` or render after mount.
- Cart lines: `SET` (productId, price incl. option extras, `options[]`, `note`) | `CUSTOM`
  (`mode: MOOKATA|SHABU`, `broths[]`, `ingredients[]`).
- Sets/à la carte are **static, not DB products** — ordering them end-to-end needs seeding as
  FIXED_SET first. Prices are set-min for range items.
- Header hides on `/`, `/login`, `/register`; `main` has `pt-16` for the fixed bar — full-bleed
  sections cancel it with `-mt-16`.
- Images: id-keyed maps + graceful fallback (gradient poster / line icon). Dropped-in photos may carry
  watermarks — `scripts/crop-watermark.ts` trims top 7% / bottom 9%.
- Thai display type needs loose leading; `leading-[0.9]` collides on 2-line names.

## More

First-time setup, `.env` table, Google OAuth, image generation, troubleshooting → `docs/INSTALL.md`.
Agent working rules → `CLAUDE.md`.

## Design system

Luxe gold-on-charcoal. Tokens in `tailwind.config.ts`: `espresso` `gold` `cream` `copper` `wine`
(legacy `ember/broth/chili/lime` still referenced by older pages). Fonts: Trirong (display),
Sarabun (body), IBM Plex Mono (prices/labels). Motion respects `prefers-reduced-motion`.
