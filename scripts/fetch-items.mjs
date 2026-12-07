#!/usr/bin/env node
/**
 * fetch-items — turns product URLs into data/items.json (the file the site reads).
 *
 * Usage:
 *   npm run fetch-items                 # parse every URL in data/urls.json
 *   npm run fetch-items -- <url> [..]   # also fetch these one-off URLs
 *
 * For each page it scrapes the image, name and price from Open Graph meta tags
 * and JSON-LD, and writes/updates data/items.json. Fields you set by hand in
 * data/urls.json (category, source, note, currency) are preserved.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { load } from 'cheerio';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const urlsPath = join(root, 'data', 'urls.json');
const itemsPath = join(root, 'data', 'items.json');

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

function slugify(url, fallback) {
  try {
    const u = new URL(url);
    const last = u.pathname.split('/').filter(Boolean).pop();
    const base = (last || u.hostname.replace(/^www\./, '')).toLowerCase();
    return base.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || fallback;
  } catch {
    return fallback;
  }
}

function parsePrice(value) {
  if (value == null) return null;
  const picked = Array.isArray(value) ? value[0] : value;
  const n = parseFloat(String(picked).replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : null;
}

/** Collect all JSON-LD Product nodes (including @graph) from a page. */
function readJsonLd($) {
  const products = [];
  for (const node of $('script[type="application/ld+json"]').toArray()) {
    const raw = node.attribs?.content ?? node.children?.[0]?.data ?? '{}';
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      continue;
    }
    const walk = (o) => {
      if (!o) return;
      if (Array.isArray(o)) {
        o.forEach(walk);
        return;
      }
      if (o['@graph']) walk(o['@graph']);
      const t = o['@type'];
      if (t === 'Product' || (Array.isArray(t) && t.includes('Product'))) products.push(o);
    };
    walk(data);
  }
  return products;
}

async function fetchHtml(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA, Accept: 'text/html' },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

async function parseUrl(entry) {
  const url = entry.url;
  const html = await fetchHtml(url);
  const $ = load(html);

  const products = readJsonLd($);
  const product = products[0];

  // --- name ---
  const name =
    (product?.name && String(product.name).trim()) ||
    $('meta[property="og:title"]').attr('content') ||
    $('title').first().text().trim();
  if (!name) throw new Error('could not find a product name');

  // --- image ---
  let image =
    $('meta[property="og:image"]').attr('content') ||
    $('meta[property="og:image:url"]').attr('content') ||
    product?.image;
  if (Array.isArray(image)) image = image[0];
  if (image && typeof image === 'object') image = image.url ?? image['@id'];
  let resolvedImage;
  try {
    resolvedImage = image ? new URL(image, url).href : undefined;
  } catch {
    resolvedImage = image;
  }

  // --- price / sale price ---
  const ogPrice =
    $('meta[property="og:price:amount"]').attr('content') ??
    $('meta[property="product:price:amount"]').attr('content');
  const ogCurrency =
    $('meta[property="og:price:currency"]').attr('content') ??
    $('meta[property="product:price:currency"]').attr('content');

  const offers = product?.offers;
  const offerList = offers ? (Array.isArray(offers) ? offers : [offers]) : [];
  const offerPrices = offerList.map((o) => parsePrice(o?.price)).filter((n) => n != null);
  const lowPrices = offerList.map((o) => parsePrice(o?.lowPrice)).filter((n) => n != null);

  let price = null;
  let salePrice = null;
  if (offerPrices.length) {
    const low = Math.min(...offerPrices);
    const high = Math.max(...offerPrices);
    price = high;
    salePrice = low < high ? low : null;
  }
  if (lowPrices.length) salePrice = Math.min(...lowPrices, salePrice ?? Infinity);
  if (price == null) price = parsePrice(ogPrice);
  if (price == null) throw new Error('could not find a price');

  let source = entry.source;
  if (!source) {
    try {
      source = new URL(url).hostname.replace(/^www\./, '');
    } catch {
      source = undefined;
    }
  }

  return {
    id: entry.id || slugify(url, 'item'),
    name,
    url,
    image: resolvedImage,
    price,
    salePrice,
    currency: entry.currency ?? ogCurrency ?? 'USD',
    category: entry.category,
    source,
    note: entry.note,
  };
}

async function main() {
  const fromFile = (() => {
    if (!existsSync(urlsPath)) {
      console.warn('No data/urls.json found — using only command-line URLs (if any).');
      return [];
    }
    const raw = JSON.parse(readFileSync(urlsPath, 'utf8'));
    return Array.isArray(raw) ? raw : raw.urls ?? [];
  })();

  const cliEntries = process.argv
    .slice(2)
    .filter((a) => /^https?:\/\//.test(a))
    .map((url) => ({ url }));

  const entries = [...fromFile, ...cliEntries];
  if (!entries.length) {
    console.log('Nothing to do: add URLs to data/urls.json or pass one on the command line.');
    process.exit(0);
  }

  // Existing items act as a manual layer, keyed by URL.
  let existing = [];
  if (existsSync(itemsPath)) {
    try {
      existing = JSON.parse(readFileSync(itemsPath, 'utf8')).items ?? [];
    } catch {
      existing = [];
    }
  }
  const byUrl = new Map(existing.map((it) => [it.url, it]));

  let ok = 0;
  let failed = 0;
  for (const entry of entries) {
    if (!entry?.url) continue;
    try {
      const parsed = await parseUrl(entry);
      const prev = byUrl.get(entry.url);
      const merged = {
        ...prev,
        ...parsed,
        // Hand-set fields always win over what the page reports.
        category: entry.category ?? prev?.category,
        source: entry.source ?? prev?.source ?? parsed.source,
        note: entry.note ?? prev?.note,
        currency: entry.currency ?? prev?.currency ?? parsed.currency,
      };
      byUrl.set(entry.url, merged);
      ok++;
      const tag = parsed.salePrice ? ` (sale $${parsed.salePrice})` : '';
      console.log(`  ✓ ${merged.name} — $${merged.price}${tag}`);
    } catch (err) {
      failed++;
      console.warn(`  ✗ ${entry.url}: ${err.message}`);
    }
  }

  const items = Array.from(byUrl.values()).sort(
    (a, b) =>
      (a.category ?? '').localeCompare(b.category ?? '') ||
      String(a.name).localeCompare(String(b.name)),
  );

  const out = {
    _updated: new Date().toISOString().slice(0, 10),
    items,
  };
  writeFileSync(itemsPath, JSON.stringify(out, null, 2) + '\n');
  console.log(
    `\nWrote ${items.length} item(s) to data/items.json — ${ok} fetched, ${failed} failed.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
