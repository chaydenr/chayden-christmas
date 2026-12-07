import { useEffect, useMemo, useState } from 'react';
import { Snowfall } from '@/components/Snowfall';
import { SleighIntro } from '@/components/SleighIntro';
import { Header } from '@/components/Header';
import { Stats } from '@/components/Stats';
import { Toolbar } from '@/components/Toolbar';
import { ItemGrid } from '@/components/ItemGrid';
import { EmptyState } from '@/components/EmptyState';
import { Footer } from '@/components/Footer';
import { items, updatedAt } from '@/lib/data';
import { useDebounce } from '@/hooks/useDebounce';
import { computeStats, filterItems, sortItems, uniqueCategories } from '@/lib/wishlist';
import type { SortKey } from '@/types';

type Theme = 'light' | 'dark';

export default function App() {
  const [introComplete, setIntroComplete] = useState(false);
  const [theme, setTheme] = useState<Theme>('light');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState<SortKey>('price-asc');
  const [onSaleOnly, setOnSaleOnly] = useState(false);

  const debouncedSearch = useDebounce(search, 200);
  const categories = useMemo(() => uniqueCategories(items), []);
  const stats = useMemo(() => computeStats(items), []);

  const visible = useMemo(
    () => sortItems(filterItems(items, { search: debouncedSearch, category, onSaleOnly }), sort),
    [debouncedSearch, category, onSaleOnly, sort],
  );

  // Sync the <html> class with the stored/system theme after mount.
  useEffect(() => {
    let saved: Theme | null = null;
    try {
      saved = localStorage.getItem('theme') as Theme | null;
    } catch {
      saved = null; // storage unavailable (e.g. sandboxed iframe)
    }
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial: Theme = saved ?? (prefersDark ? 'dark' : 'light');
    setTheme(initial);
  }, []);

  const toggleTheme = () =>
    setTheme((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', next === 'dark');
      try {
        localStorage.setItem('theme', next);
      } catch {
        /* storage unavailable — theme still applies for this session */
      }
      return next;
    });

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
        <Header theme={theme} onToggleTheme={toggleTheme} itemCount={items.length} />

        <main className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
          <Stats stats={stats} />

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
