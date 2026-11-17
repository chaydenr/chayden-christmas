export interface Item {
  id: string
  name: string
  description: string | null
  price: number
  category: string
  url: string | null
  imageUrl: string | null
  salePrice?: number | null
  createdAt: string
  updatedAt: string
}

export type SortOption = 'price-asc' | 'price-desc' | 'name' | 'newest'
export type CategoryFilter = 'all' | string
