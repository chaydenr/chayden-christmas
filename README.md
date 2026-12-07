# Chayden's 2026 Christmas List

A modern, monochrome wishlist anyone can **browse, search and shop**. It's a
fully static site, so it runs for free on
[GitHub Pages](https://pages.github.com/) with no server.

## Stack

- **React 19 + Vite + TypeScript** — a single-page app.
- **Tailwind CSS v4** for styling, **shadcn/ui**-style primitives.
- **framer-motion** for the motion, **lucide-react** for icons, **Geist** font.
- **Vitest** for the logic tests.
- **No backend, no database** — the list lives in `data/items.json`, which is the
  single source of truth the UI reads at build time.

## Getting started

```bash
npm install
npm run dev        # local dev server
npm run build      # type-check + production build into dist/
npm run test       # unit tests
npm run lint       # eslint
```

## Adding items

You have two ways to update the list — both write `data/items.json`, which the
site then renders.

### 1. From a product URL (recommended)

Add the URL to `data/urls.json` (optionally with a `category`, `source`,
`note` or `currency`), then:

```bash
npm run fetch-items            # parse every URL in data/urls.json
npm run fetch-items -- https://shop.example.com/great-gift   # one-off
```

The script parses each page's **Open Graph** meta tags and **JSON-LD** product
data to pull the **image, name and price**, detects **sale** pricing when a
store lists multiple offers, and merges the result into `data/items.json`.
Hand-set fields (`category`, `source`, `note`, `currency`) always win over what
the page reports. Some stores block scrapers — if a URL fails, the existing
data is kept and you can fill it in by hand.

### 2. Edit the JSON directly

Just edit `data/items.json` by hand. Each item:

```jsonc
{
  "id": "sony-wh1000xm5",
  "name": "Sony WH-1000XM5 Headphones",
  "url": "https://www.example.com/sony-wh1000xm5",
  "image": "https://…/photo.jpg",   // optional — a monochrome placeholder is shown if missing
  "price": 249.99,
  "salePrice": 199.99,              // optional — when lower than price, the item is "on sale"
  "currency": "USD",                // optional, defaults to USD
  "category": "Electronics",        // optional — used for the filter chips
  "source": "Amazon",               // optional — the retailer
  "note": "noise-cancelling"        // optional — shown under the title
}
```

> The list currently ships with **dummy items** so you can fine-tune the UI.
> Swap them for real URLs whenever you're ready.

## Deploying to GitHub Pages

The site is published by GitHub Actions
([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)): every push to
`main` runs `npm ci && npm run build` and deploys `dist/` to Pages.

- **Live site:** <https://chaydenr.github.io/chayden-christmas/>
- **Settings → Pages → Source** is set to *GitHub Actions* — leave it that way
  (don't switch to "Deploy from a branch").
- The app uses a relative asset base (`VITE_BASE=./` by default), so it works at
  that subpath with no extra config. To redeploy, just push to `main`.

## How it's organized

```
data/
  items.json       ← the wishlist (what the UI renders)
  urls.json        ← product URLs to fetch
scripts/
  fetch-items.mjs  ← parses pages → writes data/items.json
src/
  components/       ← Header, Stats, Toolbar, ItemCard, ItemGrid, …
  lib/              ← wishlist logic (filter/sort/stats) + data loading
  hooks/            ← useDebounce, useCountUp
```
