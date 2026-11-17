import { Search, X, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { SortOption, CategoryFilter } from '@/types'

interface FilterBarProps {
  search: string
  onSearchChange: (value: string) => void
  category: CategoryFilter
  onCategoryChange: (value: CategoryFilter) => void
  priceMin: string
  onPriceMinChange: (value: string) => void
  priceMax: string
  onPriceMaxChange: (value: string) => void
  sort: SortOption
  onSortChange: (value: SortOption) => void
  categories: string[]
  onClearAll: () => void
}

export function FilterBar({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  priceMin,
  onPriceMinChange,
  priceMax,
  onPriceMaxChange,
  sort,
  onSortChange,
  categories,
  onClearAll,
}: FilterBarProps) {
  const hasFilters = search || category !== 'all' || priceMin || priceMax

  return (
    <div className="sticky top-0 z-30 w-full border-b border-border/50 bg-background/95 backdrop-blur-sm">
      <div className="mx-auto w-full max-w-7xl px-4 py-3 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search gifts..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9"
              aria-label="Search items"
            />
          </div>

          {/* Category */}
          <Select
            value={category}
            onChange={(e) => onCategoryChange(e.target.value as CategoryFilter)}
            className="sm:w-[160px]"
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>

          {/* Price range */}
          <div className="flex items-center gap-2">
            <Input
              type="number"
              placeholder="Min $"
              value={priceMin}
              onChange={(e) => onPriceMinChange(e.target.value)}
              className="h-10 w-[90px] sm:w-[100px]"
              min="0"
              step="0.01"
              aria-label="Minimum price"
            />
            <span className="text-muted-foreground shrink-0">—</span>
            <Input
              type="number"
              placeholder="Max $"
              value={priceMax}
              onChange={(e) => onPriceMaxChange(e.target.value)}
              className="h-10 w-[90px] sm:w-[100px]"
              min="0"
              step="0.01"
              aria-label="Maximum price"
            />
          </div>

          {/* Sort */}
          <Select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="sm:w-[160px]"
            aria-label="Sort by"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
            <option value="name">Name: A → Z</option>
          </Select>

          {/* Clear all */}
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearAll}
              className="shrink-0 text-muted-foreground hover:text-foreground"
              aria-label="Clear all filters"
            >
              <SlidersHorizontal className="mr-1.5 h-4 w-4" />
              <span>Clear</span>
              <X className="ml-1 h-3 w-3" />
            </Button>
          )}
        </div>

        {/* Active filter count - mobile only */}
        {hasFilters && (
          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground sm:hidden">
            <span>{(() => {
              const parts: string[] = []
              if (search) parts.push(`"${search}"`)
              if (category !== 'all') parts.push(category)
              if (priceMin || priceMax) parts.push('price range')
              return `${parts.length} filter${parts.length > 1 ? 's' : ''}`
            })()} active</span>
          </div>
        )}
      </div>
    </div>
  )
}
