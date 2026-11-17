import { Snowfall } from './Snowfall'
import { Star, Snowflake } from 'lucide-react'

export function Header() {
  return (
    <header className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-8 pb-6 sm:px-6 sm:pt-12 sm:pb-8">
      {/* Background snowfall */}
      <div aria-hidden="true">
        <Snowfall />
      </div>

      {/* Hero content - centered on top of snowfall */}
      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Decorative elements */}
        <div className="mb-4 flex items-center gap-2 text-muted-foreground/60">
          <Snowflake className="h-4 w-4" />
          <span className="text-xs font-medium tracking-widest uppercase sm:text-sm">Holiday Wish List</span>
          <Star className="h-4 w-4 fill-current" />
          <Snowflake className="h-4 w-4" />
        </div>

        {/* Main title */}
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-6xl">
          Chayden&apos;s 2026{' '}
          <span className="bg-gradient-to-r from-[#C41E3A] to-[#D4A017] bg-clip-text text-transparent">
            Christmas List
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg sm:leading-relaxed">
          Browse my wishlist and make this holiday season bright ✨
        </p>

        {/* Decorative divider */}
        <div className="mt-6 flex items-center gap-3">
          <div className="h-px w-12 bg-gradient-to-r from-transparent to-border" />
          <div className="flex h-2 w-2 rounded-full bg-[#C41E3A]/80" />
          <div className="h-px w-12 bg-gradient-to-l from-transparent to-border" />
        </div>

        {/* Stats pill */}
        <div className="mt-6 flex items-center gap-4 rounded-full border border-border/50 bg-white/80 px-6 py-2 backdrop-blur-sm">
          <span className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            <Snowflake className="h-3.5 w-3.5" />
            Curated with care
          </span>
        </div>
      </div>
    </header>
  )
}
