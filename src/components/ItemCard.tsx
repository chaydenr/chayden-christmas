import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Heart, ExternalLink, ShoppingBag } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { Item } from '@/types'

const fallbackImage = '/placeholder-product.svg'

interface ItemCardProps {
  item: Item
  index: number
  onAddToWishlist: (name: string) => void
}

export function ItemCard({ item, index, onAddToWishlist }: ItemCardProps) {
  const [hovered, setHovered] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null)

  // Handle mouse leave - clear the delay timer
  const handleMouseLeave = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      setHovered(false)
    }
  }

  const handleMouseEnter = () => {
    // Delay showing hover state to avoid flicker on quick moves
    timerRef.current = setTimeout(() => setHovered(true), 200)
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleImageError = () => {
    setImageError(true)
  }

  const displayPrice = item.salePrice ?? item.price
  const isOnSale = item.salePrice != null && item.salePrice < item.price

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      layout
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Card
        className="group relative flex h-full flex-col overflow-hidden border-border/60 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
      >
        {/* Image area */}
        <div className="relative aspect-square w-full overflow-hidden bg-muted/30">
          {!imageError ? (
            <img
              src={item.imageUrl ?? fallbackImage}
              alt={item.name}
              onLoad={() => setImageLoaded(true)}
              onError={handleImageError}
              className={`h-full w-full object-cover transition-transform duration-500 ${
                hovered ? 'scale-105' : 'scale-100'
              }`}
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Heart className="h-12 w-12 text-muted-foreground/30" />
            </div>
          )}

          {/* Sale badge */}
          {isOnSale && (
            <Badge variant="sale" className="absolute left-3 top-3">
              ON SALE
            </Badge>
          )}

          {/* Hover overlay with actions */}
          {hovered && (
            <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px] transition-opacity duration-300">
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 px-4">
                <Button
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    onAddToWishlist(item.name)
                  }}
                  className="gap-1.5 bg-[#C41E3A] text-white hover:bg-[#a01830]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to Wishlist
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        <CardContent className="flex flex-1 flex-col p-4 sm:p-5">
          {/* Category tag */}
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-block rounded-full bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
              {item.category}
            </span>
            {isOnSale && (
              <span className="text-[10px] font-semibold text-[#C41E3A] uppercase tracking-wide">
                Sale
              </span>
            )}
          </div>

          {/* Item name */}
          <h3 className="mb-1 line-clamp-2 text-sm font-semibold leading-snug sm:text-base">
            {item.name}
          </h3>

          {/* Hover description snippet */}
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{
              opacity: hovered && item.description ? 1 : 0,
              height: hovered && item.description ? 'auto' : 0,
            }}
            className="overflow-hidden"
          >
            {item.description && (
              <p className="text-xs text-muted-foreground line-clamp-3">
                {item.description}
              </p>
            )}
          </motion.div>

          {/* Price */}
          <div className="mt-auto flex items-end justify-between pt-3">
            <div className="flex flex-col">
              <span
                className={`text-lg font-bold ${isOnSale ? 'text-[#C41E3A]' : 'text-foreground'}`}
              >
                ${displayPrice.toFixed(2)}
              </span>
              {isOnSale && (
                <span className="line-through text-xs text-muted-foreground">
                  ${item.price.toFixed(2)}
                </span>
              )}
            </div>

            {/* Link icon */}
            {item.url && (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full p-1.5 text-muted-foreground opacity-0 transition-opacity duration-200 hover:text-foreground group-hover/parent:opacity-100"
                aria-label={`View ${item.name} on external site`}
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
