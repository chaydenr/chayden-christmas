/**
 * Seed script: populate the Christmas list with ~10 realistic gift items
 * across Electronics, Books, Games, Fashion, Home & Living, Experiences.
 * Some items include a salePrice to simulate sales.
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const items = [
  // Electronics
  {
    name: 'Wireless Noise-Cancelling Headphones',
    url: 'https://example.com/headphones',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e569c2b7358?w=400&h=400&fit=crop',
    price: 249.99,
    category: 'Electronics',
    description: 'Premium wireless headphones with active noise cancellation and 30-hour battery life.',
  },
  {
    name: 'Smart LED Light Strip 10ft',
    url: 'https://example.com/led-strips',
    imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd21c4af56b?w=400&h=400&fit=crop',
    price: 19.99,
    salePrice: 14.99,
    category: 'Electronics',
    description: 'Color-changing LED strip lights with app control and music sync.',
  },
  // Books
  {
    name: 'The Art of Programming: A Visual Guide',
    url: 'https://example.com/programming-book',
    imageUrl: 'https://images.unsplash.com/photo-1544716275-b3ef3a8b50e8?w=400&h=400&fit=crop',
    price: 34.95,
    category: 'Books',
    description: 'A beautifully illustrated introduction to modern programming concepts.',
  },
  {
    name: 'Cozy Winter Recipes Cookbook',
    url: 'https://example.com/winter-cookbook',
    imageUrl: 'https://images.unsplash.com/photo-15126227-4875a7b03f39?w=400&h=400&fit=crop',
    price: 24.99,
    salePrice: 18.99,
    category: 'Books',
    description: 'Warm comfort food recipes for the holiday season — soups, stews, and desserts.',
  },
  // Games
  {
    name: 'Holiday Board Game Collection',
    url: 'https://example.com/board-games',
    imageUrl: 'https://images.unsplash.com/photo-1611373197952-4ed0e7a44b3e?w=400&h=400&fit=crop',
    price: 29.99,
    category: 'Games',
    description: 'Five classic board games perfect for family game night during the holidays.',
  },
  {
    name: 'Nintendo Switch Pro Controller',
    url: 'https://example.com/pro-controller',
    imageUrl: 'https://images.unsplash.com/photo-1578303712593-c3a4b2f30a19?w=400&h=400&fit=crop',
    price: 69.99,
    salePrice: 54.99,
    category: 'Games',
    description: 'Extended battery life and advanced motion controls for the Nintendo Switch.',
  },
  // Fashion
  {
    name: 'Merino Wool Winter Scarf',
    url: 'https://example.com/wool-scarf',
    imageUrl: 'https://images.unsplash.com/photo-1520903742551-ba23d0ec6872?w=400&h=400&fit=crop',
    price: 45.00,
    category: 'Fashion',
    description: 'Soft merino wool scarf in a festive plaid pattern.',
  },
  {
    name: 'Custom Engraved Snow Globe Watch',
    url: 'https://example.com/snow-globe-watch',
    imageUrl: 'https://images.unsplash.com/photo-152459209671-4e2a8c38d882?w=400&h=400&fit=crop',
    price: 159.00,
    category: 'Fashion',
    description: 'A stunning quartz watch with a rotating snow globe on the face.',
  },
  // Home & Living
  {
    name: 'Ceramic Snowflake Candle Set',
    url: 'https://example.com/candle-set',
    imageUrl: 'https://images.unsplash.com/photo-1623994073366-1c5b20697eae?w=400&h=400&fit=crop',
    price: 38.50,
    category: 'Home & Living',
    description: 'Three hand-poured soy candles with winter-themed ceramic holders.',
  },
  {
    name: 'Luxury Plush Throw Blanket',
    url: 'https://example.com/throw-blanket',
    imageUrl: 'https://images.unsplash.com/photo-1574567379488-eb72d5bc5f65?w=400&h=400&fit=crop',
    price: 59.99,
    salePrice: 44.99,
    category: 'Home & Living',
    description: 'Ultra-soft sherpa throw blanket in a classic cream color.',
  },
  // Experiences
  {
    name: 'Virtual Hot Cocoa Tasting Experience',
    url: 'https://example.com/hot-cocoa',
    imageUrl: 'https://images.unsplash.com/photo-1542993283-05a2869b725a?w=400&h=400&fit=crop',
    price: 35.00,
    category: 'Experiences',
    description: 'A guided online tasting of artisan hot cocoas from around the world.',
  },
  {
    name: 'Personalized Christmas Ornaments Kit',
    url: 'https://example.com/ornament-kit',
    imageUrl: 'https://images.unsplash.com/photo-1512389142860-3d7ccb5f4799?w=400&h=400&fit=crop',
    price: 28.00,
    salePrice: 22.00,
    category: 'Experiences',
    description: 'DIY craft kit to create custom holiday ornaments — includes paints and decorations.',
  },
]

async function main() {
  console.log('Seeding database with Christmas gift items...')
  for (const item of items) {
    await prisma.item.upsert({
      where: { url: item.url },
      update: {},
      create: item,
    })
    console.log(`  ✓ ${item.name}`)
  }
  console.log(`Seeded ${items.length} items.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
