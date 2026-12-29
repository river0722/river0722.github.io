import { useLayoutEffect, useRef } from 'react'
import { duringIdle, progressive } from '../idle'
import { Pixel, random, round, sparkle, sin } from '../scene/pixel'
import { pine, profile } from '../scene/ridges'
import type { Anchor } from '../content/profile'

function* paint(w: number, night: boolean, section: Anchor | null) {
  const p = new Pixel(w, 90)
  const rng = random(section === 'projects' ? 451 : section === 'blog' ? 681 : section === 'lab' ? 527 : 1025)
  const edge = night ? '#1e3d7a' : '#63356e'
  const middle = night ? '#152851' : '#331e51'
  const low = night ? '#0c183a' : '#1d173e'
  const dark = night ? '#070d25' : '#0d0d28'
  const gold = night ? '#8de9ff' : '#ffbe81'
  const sx = w * (section === 'lab' || section === 'blog' ? 0.21 : 0.72)
  p.rect(
    0,
    0,
    w,
    90,
    p.gradient(0, 76, [
      [0, dark + '00'],
      [0.22, low + '35'],
      [0.52, middle + 'cc'],
      [0.79, edge],
      [1, low],
    ]),
  )
  p.glow(sx, 42, 77, night ? '#42c5ff' : '#fd7648', 0.43, 0.42)
  p.oval(sx, 39, 9, 9, gold)
  for (let i = 0; i < w * 0.24; i++) {
    const x = rng() * w,
      y = 8 + rng() * 46
    p.ctx.globalAlpha = rng() * 0.48 + 0.21
    if (i % 15 === 0) sparkle(p, x, y, 1 + rng() * 1.5, gold)
    else p.dot(x, y, '#d3d9ff')
  }
  for (let i = 0; i < w * 0.125; i++) {
    const x = rng() * w,
      y = rng() * 12 + 39
    p.ctx.globalAlpha = rng() * 0.24
    p.rect(x, y, rng() * 24 + 1, 1, gold)
  }
  p.ctx.globalAlpha = 1
  for (let layer = 0; layer < 3; layer++) {
    yield
    const base = 43 + 9 * layer
    const peaks = profile(
      Array.from({ length: 13 }, (_, i) => [
        (w * i) / 12,
        base + sin(i * 1.2 + layer * 0.7) * 5 + 6 * rng() - Math.abs(i - 6) ** 1.4,
      ]),
      w,
      rng,
      0.62,
    )
    const color = [edge, middle, low][layer]
    for (let x = 0; x < w; x++) {
      if (layer === 2 && x && x % 128 === 0) yield
      const y = round(peaks[x])
      p.rect(x, y, 1, 90 - y, color)
      if (layer === 2 && rng() > 0.44) pine(p, x, y + 1, rng() * 9, rng, color)
      if (layer === 2 && rng() > 0.9) {
        p.rect(x, y + 2, 2, 1, gold)
        p.glow(x, y + 2, 4, gold, 0.38)
      }
    }
  }
  const cabin = round(w * (sx > w / 2 ? 0.18 : 0.8))
  p.rect(cabin - 8, 48, 16, 18, dark)
  p.rect(cabin + 3, 39, 3, 11, dark)
  p.poly(
    [
      [cabin - 11, 50],
      [cabin, 39],
      [cabin + 11, 50],
    ],
    dark,
  )
  for (let i = -1; i <= 1; i++) {
    p.rect(cabin + i * 5 - 1, 52, 2, 3, gold)
    p.glow(cabin + i * 5, 53, 6, gold, 0.3)
  }
  for (let x = 0; x < w; x++) {
    if (x % 128 === 0) yield
    const side = Math.abs(x / w - 0.5) * 2
    const y = round(69 - 6 * side ** 2 + sin(x * 0.1) * 2)
    p.rect(x, y, 1, 90 - y, dark)
    if (rng() > 0.56) pine(p, x, y + 1, rng() * 6 + side ** 10 * rng() * 36, rng, dark)
  }
  p.rect(
    0,
    54,
    w,
    36,
    p.gradient(54, 89, [
      [0, dark + '00'],
      [0.56, dark + 'e6'],
      [1, dark],
    ]),
  )
  return { cabin, p }
}

export function Horizon({
  night,
  section,
  still,
}: {
  night: boolean
  section: Anchor | null
  still: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const el = canvas.current!
    let stop = () => {}
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (!width || !height) return
      stop()
      const w = Math.max(180, round((width * 90) / height))
      const plan = progressive(paint(w, night, section))
      stop = duringIdle(() => {
        if (!plan.advance()) return false
        const { cabin, p } = plan.finish()
        el.width = w
        el.height = p.height
        el.getContext('2d')!.drawImage(p.canvas, 0, 0)
        el.parentElement!.style.setProperty('--cabin', (100 * cabin) / w + '%')
        return true
      })
    })
    resize.observe(el)
    return () => {
      stop()
      resize.disconnect()
    }
  }, [night, section])
  return (
    <div className="horizon" aria-hidden="true">
      <canvas ref={canvas} />
      {!still && (
        <div className="smoke">
          <i />
          <i />
          <i />
        </div>
      )}
    </div>
  )
}
