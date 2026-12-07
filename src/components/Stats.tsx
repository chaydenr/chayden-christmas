import { motion } from 'framer-motion';
import { Gift, DollarSign, TrendingDown, Package } from 'lucide-react';
import { useCountUp } from '@/hooks/useCountUp';
import type { WishlistStats } from '@/types';

function Stat({
  index,
  label,
  value,
  render,
  icon: Icon,
  accent = false,
}: {
  index: number;
  label: string;
  value: number;
  render: (n: number) => string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: boolean;
}) {
  const n = useCountUp(value);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.2 + index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="glass-panel group relative overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl"
    >
      {/* Accent glow for special stats */}
      {accent && value > 0 && (
        <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-christmas-red/20 blur-2xl" />
      )}

      <div className="relative flex items-start gap-3">
        <div
          className={`rounded-xl p-2.5 ${
            accent ? 'bg-christmas-red/20 text-christmas-red' : 'bg-accent/10 text-accent'
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 text-3xl font-bold tabular-nums">
            {accent && value > 0 && (
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-christmas-red opacity-75"></span>
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-christmas-red"></span>
              </span>
            )}
            {render(n)}
          </div>
          <div className="mt-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </div>
        </div>
      </div>

      {/* Shimmer effect on hover */}
      <div className="shimmer absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    </motion.div>
  );
}

export function Stats({ stats }: { stats: WishlistStats }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <Stat
        index={0}
        label="Things I Want"
        value={stats.count}
        render={(n) => Math.round(n).toString()}
        icon={Gift}
      />
      <Stat
        index={1}
        label="Total Value"
        value={stats.totalValue}
        render={(n) => `$${n.toFixed(2)}`}
        icon={DollarSign}
      />
      <Stat
        index={2}
        label="On Sale Now"
        value={stats.onSaleCount}
        render={(n) => Math.round(n).toString()}
        icon={TrendingDown}
        accent
      />
      <Stat
        index={3}
        label="You'd Save"
        value={stats.totalSavings}
        render={(n) => `$${n.toFixed(2)}`}
        icon={Package}
      />
    </div>
  );
}
