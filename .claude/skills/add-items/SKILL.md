---
name: add-items
description: Add new product(s) to the Christmas wishlist from one or more URLs provided by the user. Use whenever the user shares product link(s) and wants them added to the list/UI.
---

# Add Christmas list items from product URLs

The wishlist UI reads `data/items.json`. The supported workflow is: record the
URLs in `data/urls.json`, then run the scraper, which parses each page (JSON-LD
Product data + Open Graph tags) and merges results into `data/items.json`.

## Rule: apparel requires size & color

Before adding any **Apparel** item, you must have its **size** and **color**.
If the user hasn't supplied both, ask for them and wait — do not add the item
to the list until you have size and color. Store them in the item's `details`
array (e.g. `"details": ["Size: Medium", "Color: Olive Gray"]`); the UI renders
`details` as pills floating over the product image, so these key attributes are
impossible to miss. Non-apparel items don't need this.

## Workflow

1. **Collect URLs.** The user provides one or more product links. If the user
   also mentions a category, retailer name, or note (e.g. "size M"), capture
   those too. **For Apparel items, size and color are required** — see the rule
   above; ask if they're missing.

2. **Record the URLs** in `data/urls.json`, appending to the `urls` array:

   ```json
   {
     "url": "https://example.com/product-page",
     "category": "Electronics",
     "note": "optional free-text note"
   }
   ```

   Optional fields per entry: `category`, `source` (retailer name), `note`,
   `currency` (default USD), `id` (custom slug — usually omit). Infer
   `category` from the product when the user doesn't state one; existing
   categories in `data/items.json` are a good vocabulary (Accessories,
   Apparel, Books, Electronics, Home, Music, Toys, …).

3. **Run the scraper** for the new URLs:

   ```bash
   npm run fetch-items -- <url1> <url2> ...
   ```

   Re-running `npm run fetch-items` with no arguments re-parses every URL in
   `data/urls.json`. Items already in `data/items.json` are preserved by URL
   and only overwritten when the new scrape succeeds, so re-runs are safe.

   If a URL reports `✗` because the site is bot-protected (403 / "Client
   Challenge"), jump to [When scraping fails](#when-scraping-fails-bot-protected-sites)
   — don't leave it in `data/urls.json`.

4. **Verify.** The script prints one line per URL (`✓ name — $price (sale $x)`
   or `✗ url: reason`). Open `data/items.json` and confirm each new item has
   `name`, `url`, `image`, `price`, and the hand-set fields from step 2.

5. **Report** the item names and prices back to the user.

## When scraping fails (bot-protected sites)

Many retailers block the scraper's plain `fetch`. The page answers with an
HTTP 403 or a "Verifying your connection… / Client Challenge" interstitial
instead of product HTML, and the script reports `✗ url: HTTP 403` (or
"could not find a price"). Seen so far: **Chalk Line** (Shopify, Cloudflare
"managed challenge") and **Abercrombie** ("Client Challenge"). A normal browser
`User-Agent` header does **not** get past these.

Work the options in order before giving up on automatic data:

1. **Shopify `.json` endpoint.** If the URL looks like `/products/<handle>`, try
   `https://<store>/products/<handle>.json`. It returns product JSON (title,
   variant prices, images) and occasionally skips the challenge — but on some
   Cloudflare stores it is challenged too, so treat it as a quick first probe.

2. **Reader proxy.** Prefix the product URL with `https://r.jina.ai/` and fetch
   that; it renders the page to markdown past the challenge:

   ```bash
   curl -sL "https://r.jina.ai/https://www.example.com/product-page"
   ```

   Grep the result for the price (`$NN`) and the product image. The markdown is
   padded with nav/logo/related-product content — filter for the real product by
   name or by filename hints (`Front`, `Back`, `_prod`, `model`).

3. **Verify images before saving.** Confirm each candidate URL really loads and
   is an image (not a 403 page):

   ```bash
   curl -sL -o /dev/null -w "%{http_code} %{content_type}\n" "<image-url>"
   # want: 200 image/jpeg
   ```

   Image-URL shapes worth knowing:
   - **Shopify:** `https://<cdn>/cdn/shop/files/<Name>Front.jpg?v=…&width=800`
     — swap `Front`/`Back`; the `width=` param is honored, so drop it to `800`
     for a card-sized image.
   - **Abercrombie:** `https://img.abercrombie.com/is/image/anf/<item-id>_prod1?policy=product-large`
     — `_prod1` is the clean product shot (`_model1` is on-model, `_sw` is the
     colour swatch); `policy=product-large` is higher-res than `product-medium`.

4. **Fall back to a manual entry** in `data/items.json` (below) with whatever
   you recovered.

### Manual entry

Add the item to the `items` array in `data/items.json`:

```json
{
  "id": "kebab-case-slug-from-url",
  "name": "Product Name",
  "url": "https://example.com/product-page",
  "image": "https://direct-image-url.example.com/photo.jpg",
  "price": 39.5,
  "salePrice": null,
  "currency": "USD",
  "category": "Electronics",
  "source": "Retailer Name",
  "note": "optional"
}
```

Rules:

- `id` must be unique; kebab-case slug derived from the URL path.
- `image` should be a direct, absolute image URL (the UI renders it directly).
- `salePrice` only when the **item itself** is discounted and it's lower than
  `price`; otherwise omit or `null`.
- `details` (optional) holds key attributes rendered as pills over the image —
  e.g. `"details": ["Size: Medium", "Color: Olive Gray"]`. **Required for
  Apparel items** (size + color); see the rule at the top of this file.
- Keep the file prettier-formatted: `npm run format`.

Gotchas learned the hard way:

- **Site-wide promos are not sale prices.** Banners like "SALE", "25% Off
  Select Styles", or a "$20 gift off $99+" apply store-wide, not to this
  product. Only set `salePrice` for a discount shown on the item.
- **Don't add bot-protected URLs to `data/urls.json`.** The scraper will fail on
  them on every run. Keep them as manual `items.json` entries instead — they are
  keyed by URL and preserved across re-runs of `npm run fetch-items`.
- **Use the clean product URL**, not the tracking-laden link the user pasted
  (strip `utm_*`, `fbclid`, `_su_rec`, etc.); keep a `variant=` only if the user
  specifically wants that size/colour.

After a manual edit, the site picks it up on the next build/dev reload — no
other code changes needed.