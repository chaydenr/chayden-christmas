import { motion } from 'framer-motion';
import { Gift, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  itemCount: number;
}

export function Header({ theme, onToggleTheme, itemCount }: HeaderProps) {
  return (
    <header className="relative z-10 mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 pt-16 pb-8 text-center sm:px-6 sm:pt-24">
      <div className="flex w-full items-center justify-between">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
          <Gift className="h-3.5 w-3.5" />
          2026 Wishlist
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="border border-border bg-card/70 backdrop-blur"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="flex flex-col items-center gap-4"
      >
        <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
          Chayden&rsquo;s
          <br className="sm:hidden" />
          <span className="block bg-gradient-to-b from-foreground to-foreground/60 bg-clip-text text-transparent">
            2026 Christmas List
          </span>
        </h1>
        <p className="max-w-md text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
          A curated, ever-updating wishlist. Browse, search, and shop {itemCount} wish
          {itemCount === 1 ? '' : 'es'} — a few are already on sale.
        </p>
      </motion.div>
    </header>
  );
}
