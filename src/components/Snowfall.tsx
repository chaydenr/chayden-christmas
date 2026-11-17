import { useEffect, useRef, useCallback } from 'react'

interface Snowflake {
  x: number
  y: number
  size: number
  opacity: number
  speed: number
  drift: number
}

export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const flakesRef = useRef<Snowflake[]>([])
  const animFrameRef = useRef<number>(0)

  const createSnowflakes = useCallback((width: number, height: number): Snowflake[] => {
    const flakes: Snowflake[] = []
    const count = Math.floor((width * height) / 8000) // Responsive count
    for (let i = 0; i < Math.min(count, 120); i++) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height - height,
        size: Math.random() * 3 + 1,
        opacity: Math.random() * 0.6 + 0.2,
        speed: Math.random() * 1.5 + 0.5,
        drift: Math.random() * 2 - 1,
      })
    }
    return flakes
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      flakesRef.current = createSnowflakes(canvas.width, canvas.height)
    }

    resize()
    window.addEventListener('resize', resize)

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const flakes = flakesRef.current

      for (const flake of flakes) {
        ctx.beginPath()
        ctx.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`
        ctx.fill()

        flake.y += flake.speed
        flake.x += Math.sin(flake.y / 50) * flake.drift * 0.5

        // Reset when off screen
        if (flake.y > canvas.height + 10) {
          flake.y = -10
          flake.x = Math.random() * canvas.width
        }
      }

      animationFrameId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animationFrameId)
    }
  }, [createSnowflakes])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0"
      style={{ background: 'transparent' }}
      aria-hidden="true"
    />
  )
}
