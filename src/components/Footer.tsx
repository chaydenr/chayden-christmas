import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import '@fontsource/mountains-of-christmas/700.css';
import elfCandyCane from '@/assets/elf-candy-cane.gif';

type BurstBill = {
  emoji: string;
  size: number;
  dx: number;
  fall: number;
  rot: number;
  duration: number;
  delay: number;
};

type Burst = {
  id: number;
  x: number;
  y: number;
  bills: BurstBill[];
};

// Money floating from the speech bubble down to the ground around the elf.
// Dense near the elf (center), sparser toward the edges.
// Each entry: emoji, horizontal start (%), font size, fall duration (s), delay (s), sway duration (s).
const MONEY_RAIN = [
  // Light cluster right around the elf
  { emoji: '💸', left: 42, size: 26, duration: 4.5, delay: 0, sway: 2.2 },
  { emoji: '💵', left: 47, size: 22, duration: 5.2, delay: 1.4, sway: 2.8 },
  { emoji: '💸', left: 53, size: 26, duration: 4.8, delay: 2.6, sway: 2.4 },
  { emoji: '💵', left: 58, size: 20, duration: 4.6, delay: 3.3, sway: 2.6 },
  // Mid ring
  { emoji: '💸', left: 30, size: 19, duration: 5, delay: 0.4, sway: 2.9 },
  { emoji: '💵', left: 68, size: 23, duration: 5.4, delay: 1.8, sway: 2.3 },
  // Sparse at the edges
  { emoji: '💸', left: 20, size: 16, duration: 6.2, delay: 1.1, sway: 3.6 },
  { emoji: '💵', left: 88, size: 16, duration: 6.3, delay: 0.2, sway: 3.5 },
] as const;

const BURST_COUNT = 9;

export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const nextId = useRef(0);
  const lastPress = useRef<{ x: number; y: number; t: number } | null>(null);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [hint, setHint] = useState<'blink' | 'fade' | 'gone'>('blink');

  // Throw a bundle of bills from wherever in the footer is pressed (mouse, touch, pen).
  // Pointer events fire exactly once per physical press, unlike click which the
  // browser can synthesize extra copies of when the element under the finger
  // shifts mid-tap. We still guard against a re-dispatch of the same press
  // (same spot, milliseconds apart); every genuine new press throws, however fast.
  const throwMoney = (event: React.PointerEvent<HTMLElement>) => {
    const rect = footerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Ignore a re-dispatch of the same physical press (same spot, milliseconds
    // apart). Genuine presses at any speed always throw.
    const prev = lastPress.current;
    if (prev && Math.hypot(prev.x - x, prev.y - y) < 40 && event.timeStamp - prev.t < 100) {
      return;
    }
    lastPress.current = { x, y, t: event.timeStamp };

    // First real click: fade the hint out, then unmount it
    if (hint === 'blink') {
      setHint('fade');
      window.setTimeout(() => setHint('gone'), 600);
    }

    const fall = rect.height - y + 60;

    const bills: BurstBill[] = Array.from({ length: BURST_COUNT }, () => {
      const angle = (Math.random() - 0.5) * Math.PI; // fan upward-outward
      const speed = 60 + Math.random() * 90;
      return {
        emoji: Math.random() < 0.5 ? '💸' : '💵',
        size: 16 + Math.random() * 14,
        dx: Math.sin(angle) * speed,
        fall: fall + Math.random() * 60,
        rot: (Math.random() - 0.5) * 540,
        duration: 2.4 + Math.random() * 1.4,
        delay: Math.random() * 0.25,
      };
    });

    const id = nextId.current++;
    setBursts((prev) => [...prev, { id, x, y, bills }]);
    // Clean up once the longest bill has finished falling
    const lifetime = Math.max(...bills.map((b) => b.duration + b.delay)) * 1000 + 200;
    setTimeout(() => {
      setBursts((prev) => prev.filter((burst) => burst.id !== id));
    }, lifetime);
  };

  return (
    <footer ref={footerRef} onPointerUp={throwMoney} className="relative mt-24">
      <div className="flex flex-col items-center gap-8 px-4 sm:px-6">
        {/* Speech bubble — snow colors, festive font */}
        <div className="relative">
          <div className="relative z-30 rounded-3xl bg-gradient-to-b from-white to-[#dbeafe] px-6 py-4 text-center shadow-[0_0_30px_rgba(219,234,254,0.25)] sm:px-8 sm:py-5">
            <p
              className="text-lg font-bold text-[#1e3a5f] sm:text-2xl"
              style={{ fontFamily: "'Mountains of Christmas', cursive" }}
            >
              Where ya going? Stay a little longer 😉
            </p>
          </div>
          {/* Bubble tail pointing down to the elf */}
          <div className="absolute -bottom-2 left-1/2 z-30 h-4 w-4 -translate-x-1/2 rotate-45 bg-[#dbeafe]" />
        </div>

        {/* Elf with candy cane — click to throw money! */}
        <div className="relative">
          <img
            src={elfCandyCane}
            alt="A little elf hugging a candy cane — click to throw money"
            className="relative z-10 h-40 w-auto cursor-pointer object-contain drop-shadow-[0_8px_24px_rgba(0,0,0,0.5)] transition-transform duration-150 hover:scale-105 active:scale-95 sm:h-52"
          />
          {hint !== 'gone' && (
            <p
              className={cn(
                'pointer-events-none absolute left-1/2 top-[30%] z-20 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-black/60 px-4 py-1.5 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-sm sm:text-sm',
                hint === 'blink' ? 'hint-blink' : 'hint-dismiss',
              )}
            >
              Click to have some fun
            </p>
          )}
        </div>
      </div>

      {/* Money falling from the bubble to the bottom of the page */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
        {MONEY_RAIN.map((bill, i) => (
          <span
            key={i}
            className="money-bill absolute select-none"
            style={{
              left: `${bill.left}%`,
              fontSize: `${bill.size}px`,
              animationDuration: `${bill.duration}s`,
              animationDelay: `${bill.delay}s`,
            }}
          >
            <span
              className="money-sway block"
              style={{
                animationDuration: `${bill.sway}s`,
                animationDelay: `${bill.delay * 0.7}s`,
                ['--sway' as string]: `${8 + (i % 3) * 6}px`,
                ['--tilt' as string]: `${i % 2 === 0 ? 14 : -14}deg`,
              }}
            >
              {bill.emoji}
            </span>
          </span>
        ))}

        {/* Bills thrown by clicking the elf.
            Flat keyed list (not nested arrays): removing one burst must not
            re-key its siblings, or React remounts them and restarts the
            CSS animations, making old bundles "re-throw". */}
        {bursts.flatMap((burst) =>
          burst.bills.map((bill, i) => (
            <span
              key={`${burst.id}-${i}`}
              className="money-burst absolute select-none"
              style={{
                left: `${burst.x}px`,
                top: `${burst.y}px`,
                fontSize: `${bill.size}px`,
                animationDuration: `${bill.duration}s`,
                animationDelay: `${bill.delay}s`,
                ['--dx' as string]: `${bill.dx}px`,
                ['--fall' as string]: `${bill.fall}px`,
                ['--rot' as string]: `${bill.rot}deg`,
              }}
            >
              {bill.emoji}
            </span>
          )),
        )}
      </div>

      {/* Snowy ground border */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0">
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="block h-16 w-full sm:h-20"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="snow-ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#dbeafe" />
            </linearGradient>
          </defs>
          <path
            d="M0,40 C90,22 180,52 270,42 C360,32 420,18 540,30 C660,42 720,56 840,46 C960,36 1020,20 1140,30 C1260,40 1350,52 1440,36 L1440,80 L0,80 Z"
            fill="url(#snow-ground)"
          />
        </svg>
      </div>
    </footer>
  );
}