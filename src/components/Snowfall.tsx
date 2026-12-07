import { useEffect, useRef } from 'react';

interface Flake {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  opacity: number;
}

/**
 * Subtle, theme-aware snow. Renders on a fixed full-screen canvas behind the
 * content and honors `prefers-reduced-motion`.
 */
export function Snowfall({ count = 55 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    const flakes: Flake[] = [];

    const spawn = (): Flake => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.8 + 0.8,
      speed: Math.random() * 0.7 + 0.3,
      drift: Math.random() * 0.5 - 0.25,
      opacity: Math.random() * 0.45 + 0.15,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const base = '244,243,236';
      for (const f of flakes) {
        // Add a subtle glow to each flake
        const gradient = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2);
        gradient.addColorStop(0, `rgba(${base}, ${f.opacity})`);
        gradient.addColorStop(1, `rgba(${base}, 0)`);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 2, 0, Math.PI * 2);
        ctx.fill();

        // Draw the actual flake
        ctx.fillStyle = `rgba(${base}, ${f.opacity * 1.2})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();

        f.y += f.speed;
        f.x += f.drift;
        if (f.y > h + 4) {
          f.y = -4;
          f.x = Math.random() * w;
        }
        if (f.x > w + 4) f.x = -4;
        if (f.x < -4) f.x = w + 4;
      }
      raf = requestAnimationFrame(draw);
    };

    resize();
    for (let i = 0; i < count; i++) flakes.push(spawn());
    draw();
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [count]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
