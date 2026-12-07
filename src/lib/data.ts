import raw from '../../data/items.json';
import type { DataFile, WishlistItem } from '@/types';

// data/items.json is the single source of truth. The `scripts/fetch-items.mjs`
// script rewrites it from the URLs in data/urls.json; the UI just reads it.
const data = raw as unknown as DataFile;

export const items: WishlistItem[] = data.items ?? [];
export const updatedAt: string | null = data._updated ?? null;
