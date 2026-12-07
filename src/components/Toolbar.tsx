import { ChevronDown, Percent, Search, SlidersHorizontal, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { SortKey } from '@/types';

interface ToolbarProps {
  search: string;
  onSearch: (value: string) => void;
  categories: string[];
  category: string;
  onCategory: (category: string) => void;
  sort: SortKey;
  onSort: (sort: SortKey) => void;
  onSaleOnly: boolean;
  onToggleSale: () => void;
  resultCount: number;
  totalCount: number;
  onReset: () => void;
}

const SORT_LABELS: Record<SortKey, string> = {
  'price-asc': 'Price: Low → High',
  'price-desc': 'Price: High → Low',
  name: 'Name: A–Z',
  category: 'Category',
};

export function Toolbar({
  search,
  onSearch,
  categories,
  category,
  onCategory,
  sort,
  onSort,
  onSaleOnly,
  onToggleSale,
  resultCount,
  totalCount,
  onReset,
}: ToolbarProps) {
  const filtersActive = search.trim() !== '' || category !== 'All' || onSaleOnly;

  return (
    <div className="sticky top-0 z-20 -mx-4 border-b border-border/60 bg-background/85 px-4 py-4 backdrop-blur-lg sm:mx-0 sm:rounded-2xl sm:border sm:px-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative lg:flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search the wishlist…"
            aria-label="Search items"
            className="pl-10 pr-9"
          />
          {search && (
            <button
              onClick={() => onSearch('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleSale}
            aria-pressed={onSaleOnly}
            className={cn(
              'inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors',
              onSaleOnly
                ? 'border-transparent bg-accent text-accent-foreground'
                : 'border-input bg-background text-muted-foreground hover:bg-muted',
            )}
          >
            <Percent className="h-4 w-4" />
            On sale
          </button>

          <div className="relative">
            <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <select
              value={sort}
              onChange={(e) => onSort(e.target.value as SortKey)}
              aria-label="Sort items"
              className="h-10 cursor-pointer appearance-none rounded-full border border-input bg-background pl-9 pr-9 text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                <option key={key} value={key}>
                  {SORT_LABELS[key]}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>
      </div>

      <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => onCategory(c)}
            className={cn(
              'shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
              category === c
                ? 'border-transparent bg-accent text-accent-foreground'
                : 'border-border bg-transparent text-muted-foreground hover:bg-muted',
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Showing <span className="font-medium text-foreground">{resultCount}</span> of {totalCount}
        </span>
        {filtersActive && (
          <button onClick={onReset} className="font-medium transition-colors hover:text-foreground">
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
}
