import { useLayoutEffect, useRef } from 'react'
import { prepareCover, type Cover } from '../scene/covers'
import { duringIdle } from '../idle'
import { Pixel } from '../scene/pixel'
import { prepareStudio } from '../scene/studio'

interface Props {
  scene: Cover | 'studio'
  still: boolean
  topic?: number
  night?: boolean
}

export function Artwork({ scene, still, topic = 0, night = false }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const selected = useRef(topic)
  const repaint = useRef<() => void>(() => {})
  useLayoutEffect(() => {
    selected.current = topic
    repaint.current()
  }, [topic])
  useLayoutEffect(() => {
    const surface = canvas.current!
    const p = new Pixel(scene === 'studio' ? 196 : 168, scene === 'studio' ? 128 : 96, surface)
    let draw: ((p: Pixel, t: number, topic: number) => void) | undefined
    const card = surface.closest('a')
    let displayed = selected.current
    let scan = -1
    const lastScreen = document.createElement('canvas')
    lastScreen.width = 76
    lastScreen.height = 38
    const screenContext = lastScreen.getContext('2d')!
    function paint() {
      if (scene === 'studio' && displayed !== selected.current) {
        screenContext.drawImage(surface, 51, 44, 76, 38, 0, 0, 76, 38)
        displayed = selected.current
        scan = still ? -1 : t
      }
      if (!draw) draw = scene === 'studio' ? prepareStudio(night) : prepareCover(scene)
      draw(p, t, selected.current)
      if (scan >= 0) {
        const progress = Math.min(1, (t - scan) / 0.46)
        const line = Math.round(38 * progress)
        if (line < 38) {
          p.ctx.drawImage(lastScreen, 0, line, 76, 38 - line, 51, 44 + line, 76, 38 - line)
          p.rect(51, 44 + line, 76, 1, '#b6f9ff')
          p.rect(51, 43 + line, 76, 1, '#b5f9ff8a')
        } else scan = -1
      }
    }
    let raf = 0,
      last = 0,
      t = 0.68,
      visible = false,
      active = false
    function loop(now: number) {
      if (!visible || document.hidden || still) return
      if (
        now - last >= 1000 / (active ? 32 : 18) &&
        !document.documentElement.hasAttribute('data-departing')
      ) {
        if (last) t += Math.min(0.09, (now - last) / 1000) * (active ? 1.5 : 0.86)
        paint()
        last = now
      }
      raf = requestAnimationFrame(loop)
    }
    function resume() {
      if (visible && !draw && still) paint()
      cancelAnimationFrame(raf)
      last = 0
      loop(performance.now())
    }
    const observer = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting
      resume()
    })
    observer.observe(surface)
    function play() {
      active = true
    }
    function slow() {
      active = false
    }
    card?.addEventListener('pointerenter', play)
    card?.addEventListener('pointerleave', slow)
    card?.addEventListener('focus', play)
    card?.addEventListener('blur', slow)
    repaint.current = paint
    // Let the route commit independently of the gallery. An intersection
    // notification draws a visible cover and idle time fills any others.
    const cancelPreview = duringIdle(() => {
      if (!draw) paint()
      return true
    })
    if (still) paint()
    document.addEventListener('visibilitychange', resume)
    return () => {
      cancelPreview()
      observer.disconnect()
      cancelAnimationFrame(raf)
      card?.removeEventListener('pointerenter', play)
      card?.removeEventListener('pointerleave', slow)
      card?.removeEventListener('focus', play)
      card?.removeEventListener('blur', slow)
      document.removeEventListener('visibilitychange', resume)
    }
  }, [scene, still, night])
  return <canvas className={'artwork ' + scene} ref={canvas} aria-hidden="true" />
}
