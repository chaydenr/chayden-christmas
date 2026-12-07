import { ChevronDown, Sparkles, Search, SlidersHorizontal, X } from 'lucide-react';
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
  'price-asc': 'Price: Low to High',
  'price-desc': 'Price: High to Low',
  name: 'Name A to Z',
  category: 'By Category',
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
    <div className="glass-panel sticky top-0 z-20 -mx-4 rounded-none border-x-0 border-t-0 px-4 py-5 sm:mx-0 sm:rounded-2xl sm:border sm:px-6">
      {/* Search and controls row */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        {/* Search input */}
        <div className="relative lg:flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Find something specific..."
            aria-label="Search items"
            className="glass-button h-11 rounded-xl pl-11 pr-10 text-sm"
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

        {/* Filter controls */}
        <div className="flex items-center gap-3">
          {/* Sale toggle */}
          <button
            onClick={onToggleSale}
            aria-pressed={onSaleOnly}
            className={cn(
              'glass-button inline-flex h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-medium transition-all',
              onSaleOnly && 'bg-christmas-red/20 text-christmas-red',
            )}
          >
            <Sparkles className="h-4 w-4" />
            On Sale
          </button>

          {/* Sort dropdown */}
          <div className="relative">
            <SlidersHorizontal className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <select
              value={sort}
              onChange={(e) => onSort(e.target.value as SortKey)}
              aria-label="Sort items"
              className="glass-button h-11 cursor-pointer appearance-none rounded-xl pl-11 pr-10 text-sm transition-all hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                <option key={key} value={key} className="bg-background text-foreground">
                  {SORT_LABELS[key]}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>
      </div>

      {/* Category chips */}
      <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => onCategory(c)}
            className={cn(
              'glass-button shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all',
              category === c
                ? 'bg-accent text-accent-foreground shadow-lg'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Results count and reset */}
      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Showing <span className="font-semibold text-foreground">{resultCount}</span> of{' '}
          {totalCount}
        </span>
        {filtersActive && (
          <button
            onClick={onReset}
            className="font-medium text-accent transition-colors hover:text-accent/80"
          >
            Clear all filters
          </button>
        )}
      </div>
    </div>
  );
}
