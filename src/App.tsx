import { useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Header } from '@/components/Header'
import { FilterBar } from '@/components/FilterBar'
import { ItemGrid } from '@/components/ItemGrid'
import { ItemGridSkeleton } from '@/components/LoadingSkeleton'
import { useItems } from '@/hooks/useItems'

// Toast notification component (simple, built-in)
function Toast({ message, visible }: { message: string; visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.95 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
        >
          <div className="flex items-center gap-2 rounded-full bg-[#1a1a2e] px-6 py-3 text-sm font-medium text-white shadow-xl">
            <span>🎄</span>
            {message}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function App() {
  const {
    loading,
    error,
    search,
    setSearch,
    category,
    setCategory,
    priceMinStr,
    setPriceMinStr,
    priceMaxStr,
    setPriceMaxStr,
    sort,
    setSort,
    categories,
    clearAll,
    filteredItems,
  } = useItems()

  // Toast state
  const [toastMessage, setToastMessage] = useState('')
  const [toastVisible, setToastVisible] = useState(false)

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    setToastVisible(true)
    setTimeout(() => setToastVisible(false), 2000)
  }, [])

  const handleAddToWishlist = useCallback(
    (name: string) => {
      showToast(`${name} added to your wishlist!`)
    },
    [showToast],
  )

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-white via-stone-50/50 to-white">
      {/* Subtle dot pattern overlay */}
      <div
        className="fixed inset-0 z-0 opacity-[0.015]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 25% 25%, #1a1a2e 1px, transparent 1px), radial-gradient(circle at 75% 75%, #1a1a2e 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative z-10">
        {/* Hero header */}
        <Header />

        {/* Sticky filter bar */}
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          category={category}
          onCategoryChange={setCategory}
          priceMin={priceMinStr}
          onPriceMinChange={setPriceMinStr}
          priceMax={priceMaxStr}
          onPriceMaxChange={setPriceMaxStr}
          sort={sort}
          onSortChange={setSort}
          categories={categories}
          onClearAll={clearAll}
        />

        {/* Main content */}
        <main className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6">
          {loading ? (
            <ItemGridSkeleton count={8} />
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="mb-4 rounded-full bg-red-100 p-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8 text-red-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H13.5z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold">Something went wrong</h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">{error}</p>
              <p className="mt-2 text-xs text-muted-foreground/70">
                Make sure the backend server is running on port 3001.
              </p>
            </div>
          ) : (
            <>
              {/* Results count */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mb-4 flex items-center justify-between"
              >
                <p className="text-sm text-muted-foreground">
                  {filteredItems.length} gift{filteredItems.length !== 1 ? 's' : ''} found
                  {(search || category !== 'all' || priceMinStr || priceMaxStr) && (
                    <span className="ml-1 text-xs">(filtered)</span>
                  )}
                </p>
              </motion.div>

              <ItemGrid items={filteredItems} onAddToWishlist={handleAddToWishlist} />
            </>
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-border/50 py-6 text-center">
          <p className="text-xs text-muted-foreground">
            Made with 🎄 for the holidays · Chayden's 2026 Christmas List
          </p>
        </footer>
      </div>

      {/* Toast notification */}
      <Toast message={toastMessage} visible={toastVisible} />
    </div>
  )
}
