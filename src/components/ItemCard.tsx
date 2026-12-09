import { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, PackageOpen, Tag, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { currentPrice, discountPercent, formatPrice, isOnSale } from '@/lib/wishlist';
import type { WishlistItem } from '@/types';

function FallbackArt({ item }: { item: WishlistItem }) {
  const initial = item.name.trim().charAt(0).toUpperCase() || '?';
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-500/10 to-purple-500/10">
      <span className="text-7xl font-light text-white/10">{initial}</span>
      <PackageOpen className="absolute bottom-4 right-4 h-6 w-6 text-white/10" />
    </div>
  );
}

export function ItemCard({ item, index }: { item: WishlistItem; index: number }) {
  const [imgError, setImgError] = useState(false);
  const sale = isOnSale(item);
  const price = currentPrice(item);
  const currency = item.currency ?? 'USD';
  const discount = discountPercent(item);

  return (
    <motion.a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Shop ${item.name}`}
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.5,
        ease: [0.22, 1, 0.36, 1],
        delay: Math.min(index * 0.05, 0.6),
      }}
      className="group block h-full rounded-2xl text-inherit no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="glass-panel relative flex h-full flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl active:scale-[0.99]">
        {/* Image section */}
        <div className="relative aspect-square w-full overflow-hidden">
          {!imgError && item.image ? (
            <img
              src={item.image}
              alt={item.name}
              loading="lazy"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
          ) : (
            <FallbackArt item={item} />
          )}

          {/* Gradient overlay */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

          {/* Sale badge */}
          {sale && (
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 + index * 0.05 }}
              className="absolute left-3 top-3"
            >
              <Badge className="glass-button gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold backdrop-blur-md">
                <Sparkles className="h-3 w-3 text-gold" />
                On Sale{discount > 0 ? ` · -${discount}%` : ''}
              </Badge>
            </motion.div>
          )}

          {/* Category tag */}
          {item.category && (
            <span className="absolute right-3 top-3 rounded-full bg-black/40 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/90 backdrop-blur-md">
              {item.category}
            </span>
          )}

          {/* Key detail pills (size, color, …) floating over the image */}
          {item.details && item.details.length > 0 && (
            <motion.div
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.35 + index * 0.05, duration: 0.4 }}
              className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-1.5"
            >
              {item.details.map((detail) => (
                <span
                  key={detail}
                  className="rounded-full bg-black/50 px-3 py-1.5 text-[11px] font-semibold text-white shadow-lg ring-1 ring-white/25 backdrop-blur-md"
                >
                  {detail}
                </span>
              ))}
            </motion.div>
          )}
        </div>

        {/* Content section */}
        <div className="flex flex-1 flex-col gap-3 p-5">
          {item.source && (
            <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              <Tag className="h-3 w-3" />
              {item.source}
            </div>
          )}

          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-foreground sm:text-lg">
            {item.name}
          </h3>

          {item.note && (
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {item.note}
            </p>
          )}

          <div className="mt-auto flex items-end justify-between gap-3 pt-4">
            <div className="flex flex-col gap-1">
              <span className="text-2xl font-bold tabular-nums text-foreground">
                {formatPrice(price, currency)}
              </span>
              {sale && (
                <span className="text-sm tabular-nums text-muted-foreground line-through">
                  {formatPrice(item.price, currency)}
                </span>
              )}
            </div>

            <span
              aria-hidden="true"
              className={cn(
                'glass-button inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all group-hover:scale-105',
              )}
            >
              Shop
              <ExternalLink className="h-4 w-4" />
            </span>
          </div>
        </div>

        {/* Subtle glow effect on hover */}
        <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/10 to-purple-500/10" />
        </div>
      </div>
    </motion.a>
  );
}
