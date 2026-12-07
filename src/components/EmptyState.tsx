import { motion } from 'framer-motion';
import { PackageSearch, Sparkles } from 'lucide-react';

export function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="glass-panel flex flex-col items-center justify-center gap-5 rounded-2xl py-24 text-center"
    >
      <div className="relative">
        <PackageSearch className="h-14 w-14 text-muted-foreground" />
        <motion.div
          className="absolute -right-2 -top-2 text-gold"
          animate={{
            rotate: [0, 15, -15, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <Sparkles className="h-5 w-5" />
        </motion.div>
      </div>
      <div className="space-y-2">
        <p className="text-lg font-semibold text-foreground">Hmm, nothing matches that</p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Try clearing your search or picking a different category
        </p>
      </div>
      <button
        onClick={onReset}
        className="glass-button rounded-full px-6 py-2.5 text-sm font-semibold transition-all hover:scale-105 active:scale-95"
      >
        Show me everything
      </button>
    </motion.div>
  );
}
