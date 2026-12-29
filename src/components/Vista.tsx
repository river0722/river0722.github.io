import { useLayoutEffect, useRef } from 'react'
import { Pixel, clamp, lerp, smooth } from '../scene/pixel'
import { panorama, vistaHeight } from '../scene/places/panorama'
import type { Weather } from '../scene/weather'

interface Props {
  id: string
  still: boolean
  night: boolean
  weather: Weather
}

// The page, weather and clock have separate lifetimes. Changing a brush,
// weather or theme never resets the position of a train or cable car.
export function Vista({ id, still, night, weather }: Props) {
  const surface = useRef<HTMLCanvasElement>(null)
  const options = useRef({ still, night, weather })
  const redraw = useRef(() => {})
  useLayoutEffect(() => {
    options.current = { still, night, weather }
    redraw.current()
  }, [night, still, weather])
  useLayoutEffect(() => {
    const canvas = surface.current!
    let plan: ReturnType<typeof panorama> | undefined
    let p: Pixel
    let raf = 0,
      started = 0,
      time = 0,
      previous = 0,
      dx = 0,
      dy = 0,
      x = 0,
      y = 0
    let prior: HTMLCanvasElement | undefined
    let visible = true,
      resized = true
    const parent = canvas.parentElement!
    // Start with the same projection used for prepainting. Reading the new
    // header's client size here would force a synchronous layout of the page.
    let w = window.innerWidth,
      h = vistaHeight(id, w, window.innerHeight)
    function draw(now: number) {
      raf = 0
      if (document.hidden || !visible) return
      const { night, weather, still } = options.current
      if (!plan || resized || night !== plan.l.night) {
        if (!w || !h) return
        const next = panorama(id, night, w, h)
        resized = false
        if (next !== plan) {
          if (!still && plan && next.l.night !== plan.l.night && next.l.w === plan.l.w) {
            prior = document.createElement('canvas')
            prior.width = canvas.width
            prior.height = canvas.height
            prior.getContext('2d')!.drawImage(canvas, 0, 0)
            started = now
          } else prior = undefined
          if (!plan || plan.l.w !== next.l.w || plan.l.h !== next.l.h)
            p = new Pixel(next.l.w, next.l.h, canvas)
          plan = next
          canvas.dataset.place = plan.l.place
        }
      }
      if (
        still ||
        !previous ||
        (now - previous >= 31 && !document.documentElement.hasAttribute('data-departing'))
      ) {
        if (still) prior = undefined
        const step = previous ? clamp(now - previous, 0, 90) : 0
        const ease = 1 - Math.exp(-step * 0.006)
        if (!still) time += step * 0.001
        dx = still ? 0 : lerp(dx, x, ease)
        dy = still ? 0 : lerp(dy, y, ease)
        plan.finish()(p, time, dx, dy, weather)
        if (prior) {
          const u = clamp((now - started) / 600)
          p.ctx.globalAlpha = 1 - smooth(u)
          p.ctx.drawImage(prior, 0, 0)
          p.ctx.globalAlpha = 1
          if (u === 1) prior = undefined
        }
        previous = now
      }
      if (!still) raf = requestAnimationFrame(draw)
    }
    function restart() {
      cancelAnimationFrame(raf)
      previous = 0
      draw(performance.now())
    }
    function pointer(e: PointerEvent) {
      if (!visible || options.current.still || e.pointerType !== 'mouse') return
      x = (0.5 - e.clientX / innerWidth) * 7
      y = (0.5 - e.clientY / innerHeight) * 3
    }
    function reset() {
      x = y = 0
    }
    const observer = new IntersectionObserver((records) => {
      const on = records[records.length - 1].isIntersecting
      if (visible !== on) {
        visible = on
        restart()
      }
    })
    const sizing = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (!width || !height || (Math.round(width) === w && Math.round(height) === h)) return
      w = Math.round(width)
      h = Math.round(height)
      resized = true
      if (options.current.still || !raf) restart()
    })
    redraw.current = restart
    canvas.getContext('2d', { alpha: false })
    restart()
    observer.observe(parent)
    sizing.observe(parent)
    document.addEventListener('pointermove', pointer, { passive: true })
    document.addEventListener('pointerleave', reset)
    document.addEventListener('visibilitychange', restart)
    if (id === 'lab/stamp') document.addEventListener('river:stamp', restart)
    return () => {
      redraw.current = () => {}
      cancelAnimationFrame(raf)
      observer.disconnect()
      sizing.disconnect()
      document.removeEventListener('pointermove', pointer)
      document.removeEventListener('pointerleave', reset)
      document.removeEventListener('visibilitychange', restart)
      document.removeEventListener('river:stamp', restart)
    }
  }, [id])
  return (
    <div className="vista" data-view={id} aria-hidden="true">
      <canvas ref={surface} />
    </div>
  )
}
