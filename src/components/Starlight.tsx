import { memo, useLayoutEffect, useRef } from 'react'
import { Pixel, random, round, sin, sparkle } from '../scene/pixel'

// The margins share one clock and two tiny sprites. No DOM layer or CSS
// animation for each star, and no full-width transparent canvas to repaint.
const randomStar = random(1125)
const stars = Array.from({ length: 112 }, (_, i) => ({
  side: i % 2,
  x: 0.09 + randomStar() * 0.8,
  y: (i + randomStar()) / 112,
  speed: 0.46 + randomStar() * 0.62,
  phase: randomStar() * 6.28,
  drift: randomStar() * 8 - 4,
  size: i % 5 === 0 ? 0.6 + randomStar() * 0.46 : 0,
}))

export const Starlight = memo(function Starlight({ night, still }: { night: boolean; still: boolean }) {
  const field = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const bank = field.current!
    const canvases = Array.from(bank.querySelectorAll('canvas'))
    const dot = new Pixel(10, 10),
      star = new Pixel(16, 16)
    const light = night ? '#a7faff' : '#ffd19a'
    dot.glow(5, 5, 5, light, 0.53)
    dot.rect(4, 4, 2, 2, night ? '#dcffff' : '#fff4ff')
    star.glow(8, 8, 8, light, 0.45)
    sparkle(star, 8, 8, 6, light)
    const edges = canvases.map((canvas) => canvas.getContext('2d')!)
    let visible = false,
      raf = 0,
      last = -100
    function paint(time: number) {
      for (const c of edges) c.clearRect(0, 0, c.canvas.width, c.canvas.height)
      for (const s of stars) {
        const c = edges[s.side]
        const phase = s.phase + time * s.speed
        const x = round(s.x * c.canvas.width + s.drift * sin(phase * 0.64))
        const y = round(s.y * c.canvas.height + sin(phase) * 6)
        c.globalAlpha = 0.48 + sin(phase * 1.61) * 0.24 + sin(phase * 0.6) * 0.11
        const size = s.size ? 2 * round(8 * s.size + sin(phase)) : 10
        c.drawImage(s.size ? star.canvas : dot.canvas, x - size / 2, y - size / 2, size, size)
      }
    }
    function tick(now: number) {
      if (!visible || document.hidden) return
      if (now - last >= 80 || still) {
        paint(still ? 0 : now * 0.001)
        last = now
      }
      if (!still) raf = requestAnimationFrame(tick)
    }
    function resume() {
      cancelAnimationFrame(raf)
      last = -100
      tick(performance.now())
    }
    const resize = new ResizeObserver(() => {
      const w = canvases[0].clientWidth,
        h = canvases[0].clientHeight
      for (const c of edges) {
        c.canvas.width = w
        c.canvas.height = Math.min(6144, h)
        c.imageSmoothingEnabled = false
      }
      resume()
    })
    const observer = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting
      resume()
    })
    resize.observe(canvases[0])
    observer.observe(bank)
    document.addEventListener('visibilitychange', resume)
    return () => {
      cancelAnimationFrame(raf)
      resize.disconnect()
      observer.disconnect()
      document.removeEventListener('visibilitychange', resume)
    }
  }, [night, still])
  return (
    <div ref={field} className="star-bank" aria-hidden="true">
      <canvas />
      <canvas />
    </div>
  )
})
