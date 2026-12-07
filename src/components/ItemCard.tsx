import { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, PackageOpen, Percent, Tag } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { currentPrice, discountPercent, formatPrice, isOnSale } from '@/lib/wishlist';
import type { WishlistItem } from '@/types';

function FallbackArt({ item }: { item: WishlistItem }) {
  const initial = item.name.trim().charAt(0).toUpperCase() || '?';
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-background">
      <span className="text-6xl font-light text-muted-foreground/25">{initial}</span>
      <PackageOpen className="absolute bottom-3 right-3 h-5 w-5 text-muted-foreground/20" />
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
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut', delay: Math.min(index * 0.04, 0.5) }}
      className="group h-full"
    >
      <Card className="relative flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
        <div className="relative aspect-square w-full overflow-hidden bg-muted">
          {!imgError && item.image ? (
            <img
              src={item.image}
              alt={item.name}
              loading="lazy"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <FallbackArt item={item} />
          )}

          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/25 to-transparent" />

          {sale && (
            <Badge className="absolute left-3 top-3 bg-background/85 text-foreground backdrop-blur">
              <Percent className="h-3 w-3" />
              On Sale{discount > 0 ? ` · -${discount}%` : ''}
            </Badge>
          )}

          {item.category && (
            <span className="absolute right-3 top-3 rounded-full bg-background/80 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-foreground backdrop-blur">
              {item.category}
            </span>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
          {item.source && (
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-muted-foreground">
              <Tag className="h-3 w-3" />
              {item.source}
            </div>
          )}

          <h3 className="line-clamp-2 text-sm font-semibold leading-snug sm:text-base">
            {item.name}
          </h3>

          {item.note && <p className="line-clamp-2 text-xs text-muted-foreground">{item.note}</p>}

          <div className="mt-auto flex items-end justify-between gap-2 pt-3">
            <div className="flex flex-col">
              <span className="text-lg font-bold tabular-nums">
                {formatPrice(price, currency)}
              </span>
              {sale && (
                <span className="text-xs tabular-nums text-muted-foreground line-through">
                  {formatPrice(item.price, currency)}
                </span>
              )}
            </div>

            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-xs font-medium text-accent-foreground transition-all hover:opacity-90 active:scale-95',
              )}
            >
              Shop
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </CardContent>
      </Card>
    </motion.article>
  );
}
