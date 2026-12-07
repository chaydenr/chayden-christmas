import { describe, expect, it } from 'vitest';
import {
  computeStats,
  currentPrice,
  discountPercent,
  filterItems,
  isOnSale,
  sortItems,
  uniqueCategories,
} from './wishlist';
import type { WishlistItem } from '../types';

const items: WishlistItem[] = [
  { id: 'a', name: 'Alpha', url: 'https://x.com/a', price: 100, salePrice: 80, category: 'Books' },
  { id: 'b', name: 'Bravo', url: 'https://x.com/b', price: 50, category: 'Electronics' },
  { id: 'c', name: 'charlie', url: 'https://x.com/c', price: 250, salePrice: 250, category: 'Home' },
];

describe('sale helpers', () => {
  it('treats a lower salePrice as on sale', () => {
    expect(isOnSale(items[0])).toBe(true);
    expect(isOnSale(items[1])).toBe(false);
  });

  it('reports the current (sale) price', () => {
    expect(currentPrice(items[0])).toBe(80);
    expect(currentPrice(items[1])).toBe(50);
  });

  it('ignores a salePrice equal to the retail price', () => {
    expect(isOnSale(items[2])).toBe(false);
    expect(discountPercent(items[2])).toBe(0);
  });

  it('computes a whole-number discount', () => {
    expect(discountPercent(items[0])).toBe(20);
  });
});

describe('filtering', () => {
  it('filters by category and search', () => {
    expect(filterItems(items, { search: '', category: 'Books', onSaleOnly: false })).toHaveLength(1);
    expect(
      filterItems(items, { search: 'cha', category: 'All', onSaleOnly: false }),
    ).toHaveLength(1);
    expect(filterItems(items, { search: '', category: 'All', onSaleOnly: true })).toHaveLength(1);
  });
});

describe('sorting', () => {
  it('sorts by price ascending using the current price', () => {
    const sorted = sortItems(items, 'price-asc').map((i) => i.id);
    expect(sorted).toEqual(['b', 'a', 'c']);
  });

  it('sorts names case-insensitively', () => {
    const sorted = sortItems(items, 'name').map((i) => i.id);
    expect(sorted).toEqual(['a', 'b', 'c']);
  });
});

describe('stats and categories', () => {
  it('sums current value and savings', () => {
    const stats = computeStats(items);
    expect(stats.count).toBe(3);
    expect(stats.onSaleCount).toBe(1);
    expect(stats.totalSavings).toBe(20);
    expect(stats.totalValue).toBe(80 + 50 + 250);
  });

  it('lists categories with All first, sorted', () => {
    expect(uniqueCategories(items)).toEqual(['All', 'Books', 'Electronics', 'Home']);
  });
});
