import type { SortKey, WishlistItem, WishlistStats } from '@/types';

/** The price a shopper pays right now (sale price when on sale). */
export function currentPrice(item: WishlistItem): number {
  const sale = item.salePrice ?? null;
  return sale != null && sale < item.price ? sale : item.price;
}

export function isOnSale(item: WishlistItem): boolean {
  const sale = item.salePrice ?? null;
  return sale != null && sale < item.price;
}

export function discountPercent(item: WishlistItem): number {
  if (!isOnSale(item) || item.price <= 0) return 0;
  return Math.round((1 - currentPrice(item) / item.price) * 100);
}

export function formatPrice(value: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(value);
}

export interface FilterOptions {
  search: string;
  category: string;
  onSaleOnly: boolean;
}

export function filterItems(items: WishlistItem[], opts: FilterOptions): WishlistItem[] {
  const q = opts.search.trim().toLowerCase();
  return items.filter((it) => {
    if (opts.category !== 'All' && (it.category ?? 'Uncategorized') !== opts.category) return false;
    if (opts.onSaleOnly && !isOnSale(it)) return false;
    if (q) {
      const haystack = `${it.name} ${it.source ?? ''} ${it.category ?? ''} ${it.note ?? ''}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function sortItems(items: WishlistItem[], sort: SortKey): WishlistItem[] {
  const copy = [...items];
  switch (sort) {
    case 'price-asc':
      copy.sort((a, b) => currentPrice(a) - currentPrice(b));
      break;
    case 'price-desc':
      copy.sort((a, b) => currentPrice(b) - currentPrice(a));
      break;
    case 'name':
      copy.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'category':
      copy.sort(
        (a, b) =>
          (a.category ?? '').localeCompare(b.category ?? '') || a.name.localeCompare(b.name),
      );
      break;
  }
  return copy;
}

export function computeStats(items: WishlistItem[]): WishlistStats {
  let totalValue = 0;
  let onSaleCount = 0;
  let totalSavings = 0;
  for (const it of items) {
    totalValue += currentPrice(it);
    if (isOnSale(it)) {
      onSaleCount += 1;
      totalSavings += it.price - currentPrice(it);
    }
  }
  return { count: items.length, totalValue, onSaleCount, totalSavings };
}

export function uniqueCategories(items: WishlistItem[]): string[] {
  const set = new Set<string>();
  for (const it of items) set.add(it.category ?? 'Uncategorized');
  return ['All', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
}
