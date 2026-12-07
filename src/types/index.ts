export interface WishlistItem {
  /** Stable id, usually a slug derived from the item URL. */
  id: string;
  name: string;
  /** The page the shopper should visit to buy the item. */
  url: string;
  image?: string;
  /** Current (retail) price in `currency`. */
  price: number;
  /** If set and lower than `price`, the item is on sale. */
  salePrice?: number | null;
  currency?: string;
  category?: string;
  /** Retailer / store name, e.g. "Amazon". */
  source?: string;
  note?: string;
  /** Short key attributes (e.g. size, color) rendered as pills over the image. */
  details?: string[];
}

export type SortKey = 'price-asc' | 'price-desc' | 'name' | 'category';

export interface WishlistStats {
  count: number;
  totalValue: number;
  onSaleCount: number;
  totalSavings: number;
}

/** Shape of data/items.json. */
export interface DataFile {
  _updated?: string;
  items: WishlistItem[];
}
