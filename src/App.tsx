import { useMemo, useState } from 'react';
import { Snowfall } from '@/components/Snowfall';
import { SleighIntro } from '@/components/SleighIntro';
import { Header } from '@/components/Header';
import { Toolbar } from '@/components/Toolbar';
import { ItemGrid } from '@/components/ItemGrid';
import { EmptyState } from '@/components/EmptyState';
import { Footer } from '@/components/Footer';
import { items, updatedAt } from '@/lib/data';
import { useDebounce } from '@/hooks/useDebounce';
import { filterItems, sortItems, uniqueCategories } from '@/lib/wishlist';
import type { SortKey } from '@/types';

export default function App() {
  const [introComplete, setIntroComplete] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState<SortKey>('price-asc');
  const [onSaleOnly, setOnSaleOnly] = useState(false);

  const debouncedSearch = useDebounce(search, 200);
  const categories = useMemo(() => uniqueCategories(items), []);

  const visible = useMemo(
    () => sortItems(filterItems(items, { search: debouncedSearch, category, onSaleOnly }), sort),
    [debouncedSearch, category, onSaleOnly, sort],
  );

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setOnSaleOnly(false);
  };

  if (!introComplete) {
    return (
      <div className="relative min-h-screen">
        <Snowfall />
        <SleighIntro onComplete={() => setIntroComplete(true)} />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <Snowfall />
      <div className="relative z-10">
        <Header itemCount={items.length} showSleigh={true} />

        <main className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
          <div className="mt-8">
            <Toolbar
              search={search}
              onSearch={setSearch}
              categories={categories}
              category={category}
              onCategory={setCategory}
              sort={sort}
              onSort={setSort}
              onSaleOnly={onSaleOnly}
              onToggleSale={() => setOnSaleOnly((v) => !v)}
              resultCount={visible.length}
              totalCount={items.length}
              onReset={resetFilters}
            />
          </div>

          <div className="mt-8">
            {visible.length > 0 ? (
              <ItemGrid items={visible} />
            ) : (
              <EmptyState onReset={resetFilters} />
            )}
          </div>
        </main>

        <Footer updatedAt={updatedAt} />
      </div>
    </div>
  );
}
