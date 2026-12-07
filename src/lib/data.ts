import raw from '../../data/items.json';
import type { DataFile, WishlistItem } from '@/types';
import tankTopsBlack from '@/assets/tank-tops-black.jpg';
import tankTopsWhite from '@/assets/tank-tops-white.jpg';

// data/items.json is the single source of truth. The `scripts/fetch-items.mjs`
// script rewrites it from the URLs in data/urls.json; the UI just reads it.
const data = raw as unknown as DataFile;

// The Amazon listings don't expose product images, so these two items use
// local photos keyed by item id.
const localImages: Record<string, string> = {
  'ekkovision-beaters-black': tankTopsBlack,
  'ekkovision-beaters-white': tankTopsWhite,
};

export const items: WishlistItem[] = (data.items ?? []).map((item) =>
  localImages[item.id] ? { ...item, image: localImages[item.id] } : item,
);
export const updatedAt: string | null = data._updated ?? null;
