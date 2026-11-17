/**
 * Christmas List — Express server with Prisma ORM.
 *
 * Endpoints:
 *   GET  /api/health          — Health check (returns item count)
 *   GET  /api/items           — List/filter/sort/paginate items
 *   GET  /api/items/:id       — Get single item by ID
 *   POST /api/items           — Create item from URL (scrapes name, image, price)
 *
 * In production, also serves the built React app on the same port.
 */

import cors from 'cors'
import express, { Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { ItemInput, scrapeItem } from './services/scrapeService.js'
import { join } from 'path'

// ─── Setup ───────────────────────────────────────────────────────────────────

const app = express()
const PORT = Number(process.env.PORT) || 3001
const prisma = new PrismaClient()

app.use(cors())
app.use(express.json())

// ─── Health ──────────────────────────────────────────────────────────────────

/**
 * GET /api/health
 * Returns server status and the total number of items in the database.
 */
app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    const count = await prisma.item.count()
    return res.json({ status: 'ok', itemsCount: count })
  } catch {
    return res.status(500).json({ status: 'error', message: 'Database unavailable' })
  }
})

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Valid sort fields and directions for input validation. */
const VALID_SORT_FIELDS = ['price', 'name', 'createdAt'] as const
const VALID_SORT_ORDERS = ['asc', 'desc'] as const

type SortField = (typeof VALID_SORT_FIELDS)[number]
type SortOrder = (typeof VALID_SORT_ORDERS)[number]

/** Parse a numeric query param; returns NaN if missing/invalid. */
function parseFloatParam(q: string | undefined): number {
  if (q === undefined || q === '') return NaN
  const n = parseFloat(q)
  return Number.isFinite(n) ? n : NaN
}

// ─── GET /api/items — List, filter, search, sort, paginate ───────────────────

/**
 * GET /api/items
 *
 * Query params:
 *   - category   (string) — exact match on Item.category
 *   - q          (string) — search name + description (case-insensitive)
 *   - minPrice   (float)  — price >= this value
 *   - maxPrice   (float)  — price <= this value
 *   - sortBy     (string) — "price" | "name" | "createdAt" (default "createdAt")
 *   - sortOrder  (string) — "asc" | "desc" (default "desc")
 *   - page       (number) — page number, 1-based (default 1)
 *   - pageSize   (number) — items per page, default 20, max 100
 *
 * Returns: { items: Item[], total, page, pageSize }
 */
app.get('/api/items', async (req: Request, res: Response) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined
    const q = typeof req.query.q === 'string' ? req.query.q : ''
    const minPrice = parseFloatParam(typeof req.query.minPrice === 'string' ? req.query.minPrice : undefined)
    const maxPrice = parseFloatParam(typeof req.query.maxPrice === 'string' ? req.query.maxPrice : undefined)
    const sortByRaw = typeof req.query.sortBy === 'string' ? req.query.sortBy : 'createdAt'
    const sortOrderRaw = typeof req.query.sortOrder === 'string' ? req.query.sortOrder : 'desc'
    const pageNum = parseFloat(typeof req.query.page === 'string' ? req.query.page : '1')
    const pageSizeNum = parseFloat(typeof req.query.pageSize === 'string' ? req.query.pageSize : '20')

    const page = Number.isNaN(pageNum) || pageNum < 1 ? 1 : pageNum
    const pageSize = Math.min(Number.isNaN(pageSizeNum) || pageSizeNum < 1 ? 20 : pageSizeNum, 100)

    if (!(VALID_SORT_FIELDS as readonly string[]).includes(sortByRaw)) {
      return res.status(400).json({ error: `Invalid sortBy. Choose from: ${VALID_SORT_FIELDS.join(', ')}` })
    }
    const sortField = sortByRaw as SortField

    if (!(VALID_SORT_ORDERS as readonly string[]).includes(sortOrderRaw)) {
      return res.status(400).json({ error: `Invalid sortOrder. Choose from: ${VALID_SORT_ORDERS.join(', ')}` })
    }
    const sortOrder = sortOrderRaw as SortOrder

    const filters: Array<Record<string, unknown>> = []

    if (category) {
      filters.push({ category })
    }

    if (q.trim()) {
      filters.push({
        OR: [
          { name: { contains: q, mode: 'insensitive' as const } },
          { description: { contains: q, mode: 'insensitive' as const } },
        ],
      })
    }

    if (!Number.isNaN(minPrice)) {
      filters.push({ price: { gte: minPrice } })
    }
    if (!Number.isNaN(maxPrice)) {
      filters.push({ price: { lte: maxPrice } })
    }

    const where = filters.length === 0 ? {} : { AND: filters }
    const skip = Math.max(0, page - 1) * pageSize

    const total = await prisma.item.count({ where: where as Record<string, unknown> })

    const items = await prisma.item.findMany({
      where: where as Record<string, unknown>,
      orderBy: { [sortField]: sortOrder },
      skip: Math.floor(skip),
      take: Math.max(1, pageSize),
    })

    return res.json({ items, total, page: Math.max(1, page), pageSize: Math.min(pageSize, 100) })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return res.status(500).json({ error: 'Failed to fetch items', details: msg })
  }
})

// ─── GET /api/items/:id — Single item ────────────────────────────────────────

/**
 * GET /api/items/:id
 * Returns a single item by UUID or 404.
 */
app.get('/api/items/:id', async (req: Request, res: Response) => {
  try {
    const id = typeof req.params.id === 'string' ? req.params.id : ''
    if (!id) return res.status(400).json({ error: 'Invalid item ID' })

    const item = await prisma.item.findUnique({ where: { id } })
    if (!item) return res.status(404).json({ error: 'Item not found' })

    return res.json(item)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return res.status(500).json({ error: 'Failed to fetch item', details: msg })
  }
})

// ─── POST /api/items — Create from URL ───────────────────────────────────────

/**
 * POST /api/items
 * Body: { url: string }
 * Scrapes the given URL for product info and creates an Item record.
 */
app.post('/api/items', async (req: Request, res: Response) => {
  try {
    const body = req.body as { url?: string }
    if (!body.url || typeof body.url !== 'string') {
      return res.status(400).json({ error: '{ url: string } is required' })
    }

    const result = await scrapeItem(body.url)

    if ('error' in result) {
      return res.status(422).json(result)
    }

    const itemInput = result as ItemInput

    try {
      const item = await prisma.item.create({
        data: {
          name: itemInput.name,
          url: body.url,
          imageUrl: itemInput.imageUrl || undefined,
          price: itemInput.price ?? 0,
          category: 'Uncategorized',
          description: `Scraped from ${body.url}`,
        },
      })

      return res.status(201).json(item)
    } catch (createErr) {
      if ((createErr as Error).message.includes('Unique constraint')) {
        return res.status(409).json({ error: 'An item with this URL already exists' })
      }
      throw createErr
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return res.status(500).json({ error: 'Failed to create item', details: msg })
  }
})

// ─── Serve built React app in production ────────────────────────────────────────

const isProduction = process.env.NODE_ENV === 'production'

if (isProduction) {
  const publicDir = join(__dirname, '..', 'public')
  app.use(express.static(publicDir, { dotfiles: 'ignore' }))

  // Client-side routing fallback: serve index.html for non-API routes
  app.get(/^\/(?!api).*/, (_req, res) => {
    res.sendFile(join(publicDir, 'index.html'))
  })
}

// ─── Start server on all network interfaces (0.0.0.0) ────────────────────────

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Christmas List app running at http://localhost:${PORT}`)
})
