import { Heart, Snowflake } from 'lucide-react';

export function Footer({ updatedAt }: { updatedAt: string | null }) {
  return (
    <footer className="mx-auto max-w-6xl px-4 pb-16 pt-20 text-center sm:px-6">
      <div className="glass-panel mx-auto max-w-md rounded-2xl p-6">
        <div className="mb-4 flex items-center justify-center gap-2">
          <Snowflake className="h-5 w-5 text-blue-400" />
          <p className="text-sm font-medium text-foreground">
            Thanks for stopping by my list!
          </p>
          <Snowflake className="h-5 w-5 text-blue-400" />
        </div>
        <p className="mb-4 text-xs leading-relaxed text-muted-foreground">
          If you're thinking about getting me something, I'd really appreciate it. But honestly,
          just having you check this out already means a lot. Thanks for being part of my holiday
          season!
        </p>
        <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          Made with <Heart className="h-3 w-3 fill-christmas-red text-christmas-red" /> for the{' '}
          {new Date().getFullYear()} holidays
          {updatedAt ? <span className="hidden sm:inline">· updated {updatedAt}</span> : null}
        </p>
      </div>
    </footer>
  );
}
