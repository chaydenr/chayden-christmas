/**
 * URL Parsing Service — scrapeItem(url) extracts product info from a webpage.
 *
 * Uses global fetch for HTTP fetching and `cheerio` for HTML parsing.
 * Extracts: name (og:title -> h1), imageUrl (og:image), price ($ pattern in text).
 * Returns gracefully on errors with a structured message.
 */

import { CheerioAPI, load } from 'cheerio'

export interface ItemInput {
  name: string
  url: string
  imageUrl?: string
  price?: number
}

interface ScrapeError {
  error: string
  details?: string
}

/** Parse an HTML page and extract product metadata. */
async function scrapeItem(url: string): Promise<ItemInput | ScrapeError> {
  let controller: AbortController | null = null
  try {
    controller = new AbortController()
    const timeoutId = setTimeout(() => controller!.abort(), 10_000)

    const resp = await fetch(url, {
      redirect: 'follow',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
      },
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!resp.ok) {
      return { error: `HTTP ${resp.status}`, details: `Request to ${url} returned status ${resp.status}` }
    }

    const html = await resp.text()
    const $: CheerioAPI = load(html)

    // Extract name from og:title first, fallback to h1
    const ogTitle = $('meta[property="og:title"]').attr('content')?.trim() ?? ''
    const h1Text = $('h1').first().text()?.trim() ?? ''
    const name = ogTitle || h1Text || 'Unknown Product'

    // Extract image from og:image
    const ogImage = $('meta[property="og:image"]').attr('content')?.trim() ?? ''

    // Extract price by scanning all text for $ patterns
    let price: number | undefined
    const bodyText = $('body').text()
    const priceMatches = bodyText.match(/\$\d+(?:\.\d{2})?/g)
    if (priceMatches && priceMatches.length > 0) {
      // Take the highest dollar value found (likely the actual price, not tax/shipping)
      const prices = priceMatches.map((m: string) => parseFloat(m.replace('$', '')))
      price = Math.max(...prices)
    }

    return { name, url: resp.url ?? url, imageUrl: ogImage || undefined, price }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return { error: 'Fetch failed', details: `Could not reach ${url}: ${message}` }
  }
}

export { scrapeItem }
