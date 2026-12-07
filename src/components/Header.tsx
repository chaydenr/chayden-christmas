import { motion } from 'framer-motion';
import { Moon, Sun, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  itemCount: number;
}

export function Header({ theme, onToggleTheme, itemCount }: HeaderProps) {
  return (
    <header className="relative z-10 mx-auto flex max-w-6xl flex-col items-center gap-8 px-4 pt-20 pb-12 text-center sm:px-6 sm:pt-28">
      {/* Top bar with theme toggle */}
      <div className="flex w-full items-center justify-between">
        <div className="glass-panel rounded-full px-4 py-2">
          <span className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Sparkles className="h-4 w-4 text-gold" />
            Holiday {new Date().getFullYear()}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="glass-button h-10 w-10 rounded-full"
        >
          {theme === 'dark' ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </Button>
      </div>

      {/* Hero section */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center gap-6"
      >
        <div className="relative">
          <h1 className="text-balance text-5xl font-bold tracking-tight sm:text-7xl">
            <span className="block bg-gradient-to-b from-white via-white to-white/70 bg-clip-text text-transparent">
              Chayden's
            </span>
            <span className="block bg-gradient-to-b from-blue-300 via-blue-400 to-blue-500 bg-clip-text text-transparent glow-text">
              Christmas List
            </span>
          </h1>
          {/* Decorative sparkle */}
          <motion.div
            className="absolute -right-4 -top-2 text-gold"
            animate={{
              rotate: [0, 15, -15, 0],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <Sparkles className="h-6 w-6 sm:h-8 sm:w-8" />
          </motion.div>
        </div>

        <p className="max-w-lg text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          Hey everyone! These are the things I'm hoping for this year. Have a look around —
          everything's linked so you can shop straight from the source. No pressure at all, but if
          you're curious what I've been eyeing...
        </p>

        <div className="glass-panel flex items-center gap-2 rounded-full px-5 py-2.5 text-sm">
          <span className="font-medium text-foreground">{itemCount}</span>
          <span className="text-muted-foreground">items on the list</span>
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-christmas-green opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-christmas-green"></span>
          </span>
        </div>
      </motion.div>
    </header>
  );
}
