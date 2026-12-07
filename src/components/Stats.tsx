import { motion } from 'framer-motion';
import { useCountUp } from '@/hooks/useCountUp';
import type { WishlistStats } from '@/types';

function Stat({
  index,
  label,
  value,
  render,
  pulse = false,
}: {
  index: number;
  label: string;
  value: number;
  render: (n: number) => string;
  pulse?: boolean;
}) {
  const n = useCountUp(value);
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 + index * 0.08 }}
      className="rounded-xl border border-border bg-card/70 p-4 text-left backdrop-blur sm:p-5"
    >
      <div className="flex items-center gap-1.5 text-2xl font-semibold tabular-nums sm:text-3xl">
        {pulse && value > 0 && (
          <span className="h-2 w-2 animate-pulse rounded-full bg-foreground" aria-hidden="true" />
        )}
        {render(n)}
      </div>
      <div className="mt-1 text-[11px] uppercase tracking-wide text-muted-foreground sm:text-xs">
        {label}
      </div>
    </motion.div>
  );
}

export function Stats({ stats }: { stats: WishlistStats }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Stat index={0} label="Wishlist Items" value={stats.count} render={(n) => Math.round(n).toString()} />
      <Stat
        index={1}
        label="Estimated Total"
        value={stats.totalValue}
        render={(n) => `$${n.toFixed(2)}`}
      />
      <Stat
        index={2}
        label="On Sale Now"
        value={stats.onSaleCount}
        render={(n) => Math.round(n).toString()}
        pulse
      />
      <Stat
        index={3}
        label="Total Savings"
        value={stats.totalSavings}
        render={(n) => `$${n.toFixed(2)}`}
      />
    </div>
  );
}
