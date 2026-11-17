import { useState, useEffect, useCallback, useMemo } from 'react'
import type { Item, SortOption, CategoryFilter } from '@/types'

const API_BASE = '/api/items'

export function useItems() {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [priceMinStr, setPriceMinStr] = useState('')
  const [priceMaxStr, setPriceMaxStr] = useState('')
  const [sort, setSort] = useState<SortOption>('newest')
  const [categories, setCategories] = useState<string[]>([])

  // Fetch all items on mount
  useEffect(() => {
    let cancelled = false

    const fetchItems = async () => {
      try {
        setLoading(true)
        setError(null)
        const res = await fetch(API_BASE)
        if (!res.ok) throw new Error(`Failed to load items: ${res.status}`)
        const { items }: { items: Item[] } = await res.json()
        if (cancelled) return
        setItems(items)
        const cats = Array.from(new Set(items.map((i) => i.category))).sort()
        setCategories(cats)
      } catch (err) {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchItems()
    return () => { cancelled = true }
  }, [])

  const filteredItems = useMemo(() => {
    let result = [...items]

    if (search.trim()) {
      const q = search.toLowerCase().trim()
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          (item.description?.toLowerCase().includes(q) ?? false),
      )
    }

    if (category !== 'all') {
      result = result.filter((item) => item.category === category)
    }

    const min = parseFloat(priceMinStr)
    const max = parseFloat(priceMaxStr)
    if (!isNaN(min)) result = result.filter((i) => i.price >= min)
    if (!isNaN(max)) result = result.filter((i) => i.price <= max)

    switch (sort) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        result.sort((a, b) => b.price - a.price)
        break
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name))
        break
      case 'newest':
      default:
        result.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        break
    }

    return result
  }, [items, search, category, priceMinStr, priceMaxStr, sort])

  const clearAll = useCallback(() => {
    setSearch('')
    setCategory('all')
    setPriceMinStr('')
    setPriceMaxStr('')
    setSort('newest')
  }, [])

  return {
    items,
    filteredItems,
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
  }
}
