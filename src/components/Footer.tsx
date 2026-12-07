import { Heart } from 'lucide-react';

export function Footer({ updatedAt }: { updatedAt: string | null }) {
  return (
    <footer className="mx-auto max-w-6xl px-4 pb-12 pt-16 text-center sm:px-6">
      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        Made with <Heart className="h-3 w-3 fill-current" /> for the 2026 season
        {updatedAt ? <span className="hidden sm:inline">· updated {updatedAt}</span> : null}
      </p>
    </footer>
  );
}
