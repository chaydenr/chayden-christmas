import { motion } from 'framer-motion';
import { PackageSearch, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border py-20 text-center"
    >
      <PackageSearch className="h-10 w-10 text-muted-foreground" />
      <div>
        <p className="font-medium">No items match your filters</p>
        <p className="text-sm text-muted-foreground">
          Try a different category or clear your search.
        </p>
      </div>
      <Button variant="outline" size="sm" onClick={onReset}>
        <RotateCcw className="h-3.5 w-3.5" />
        Reset filters
      </Button>
    </motion.div>
  );
}
