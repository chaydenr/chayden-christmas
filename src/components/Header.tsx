import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import candyCane from '@/assets/candy-cane.png'
import santaSleigh from '@/assets/santa-sleigh.gif'

interface HeaderProps {
  itemCount: number
  showSleigh?: boolean
}

const WREATH_LEAF_ANGLES = Array.from({ length: 12 }, (_, i) => (i * 360) / 12 + 15)

/** Evergreen wreath with red berries and a bow. */
function Wreath({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {/* branch core */}
      <circle cx="12" cy="12" r="6.2" fill="none" stroke="#15803d" strokeWidth="1.5" />
      {/* pine needles */}
      {WREATH_LEAF_ANGLES.map((angle, i) => (
        <ellipse
          key={angle}
          cx="12"
          cy="4.8"
          rx="2"
          ry="1.2"
          transform={`rotate(${angle} 12 12)`}
          fill={i % 2 === 0 ? '#22c55e' : '#16a34a'}
        />
      ))}
      {/* berries */}
      {[
        [18.4, 8.2],
        [5.6, 15.8],
        [8.2, 18.4],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.05" fill="#ef4444" />
      ))}
      {/* bow */}
      <ellipse
        cx="10.1"
        cy="19.6"
        rx="1.5"
        ry="1"
        fill="#dc2626"
        transform="rotate(-20 10.1 19.6)"
      />
      <ellipse
        cx="13.9"
        cy="19.6"
        rx="1.5"
        ry="1"
        fill="#dc2626"
        transform="rotate(20 13.9 19.6)"
      />
      <circle cx="12" cy="19.6" r="0.75" fill="#b91c1c" />
    </svg>
  )
}

export function Header({ itemCount, showSleigh = false }: HeaderProps) {
  return (
    <header className="relative z-10 mx-auto flex max-w-6xl flex-col items-center gap-8 px-4 pt-20 pb-12 text-center sm:px-6 sm:pt-28">
      {/* Hero section with sleigh */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center gap-6"
      >
        {/* Sleigh image - centered above title */}
        {showSleigh && (
          <motion.img
            src={santaSleigh}
            alt="Riding in Santa's sleigh"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="w-48 drop-shadow-2xl sm:w-56 lg:w-64"
          />
        )}

        {/* Title */}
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

        {/* Festive year mark */}
        <div className="flex items-center justify-center gap-3 text-3xl sm:gap-4 sm:text-4xl">
          <span className="hidden h-px w-14 bg-gradient-to-r from-transparent to-gold/50 sm:block" />
          {/* left candy cane is mirrored */}
          <img src={candyCane} alt="" aria-hidden="true" className="h-[1em] w-auto -scale-x-100" />
          <span className="bg-gradient-to-b from-amber-200 via-gold to-amber-500 bg-clip-text font-bold tracking-[0.18em] text-transparent drop-shadow-[0_0_24px_rgba(251,191,36,0.35)]">
            2026
          </span>
          <img src={candyCane} alt="" aria-hidden="true" className="h-[1em] w-auto" />
          <span className="hidden h-px w-14 bg-gradient-to-l from-transparent to-gold/50 sm:block" />
        </div>

        <p className="max-w-lg text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          Merry Christmas, ya filthy animals! This time of year may be cold, but this wishlist is
          HOT! Santa said these Gen Z elves don't work as hard as they used to, so he needs your
          help checking things off my list 😇 help a brotha out!
        </p>

        <div className="glass-panel flex items-center gap-2 rounded-full px-5 py-2.5 text-sm">
          <span className="font-medium text-foreground">{itemCount}</span>
          <span className="text-muted-foreground">items on the list</span>
          <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
            {/* pulsing green glow, same behavior as the old dot */}
            <span className="absolute inline-flex h-3.5 w-3.5 animate-ping rounded-full bg-christmas-green opacity-60" />
            <motion.span
              className="relative inline-flex"
              animate={{ scale: [1, 1.12, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Wreath className="h-5 w-5 drop-shadow-[0_0_6px_rgba(34,197,94,0.45)]" />
            </motion.span>
          </span>
        </div>
      </motion.div>
    </header>
  )
}
