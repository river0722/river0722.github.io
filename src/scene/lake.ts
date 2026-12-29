import { Pixel, clamp, cos, lerp, max, min, mod, random, round, sin, sparkle } from './pixel'
import type { Layout } from './layout'

export function prepareLake(l: Layout) {
  const { w, h, horizon, sx, radius, night } = l
  const depth = h - horizon
  const lake = new Pixel(w, depth)
  lake.rect(
    0,
    0,
    w,
    depth,
    lake.gradient(
      0,
      depth,
      night
        ? [
            [0, '#4baee099'],
            [0.28, '#294c99b0'],
            [0.59, '#222c72e7'],
            [1, '#0a143cff'],
          ]
        : [
            [0, '#e983aca0'],
            [0.26, '#9d53a7ab'],
            [0.61, '#493994eb'],
            [1, '#231955'],
          ],
    ),
  )
  lake.glow(sx, 0, radius * 3.4, night ? '#75e8ff' : '#ffa25d', 0.9, 1.12)
  const rng = random(77)
  const glints = Array.from({ length: round(w * 1.34) }, () => {
    const y = rng() ** 1.6
    const x = (rng() + rng() + rng() - 1.5) * radius * (0.88 + 2.4 * y)
    return { x, y, phase: rng() * 7, speed: 1 + rng() * 2.7, len: 1 + rng() ** 2 * (19 * y + 6) }
  })
  const ripples = Array.from({ length: round(w * 1.72) }, () => {
    const y = rng() ** 1.52
    return {
      x: rng() * w,
      y: y * depth,
      speed: (0.4 + rng()) * (0.66 + y * 2),
      len: 1 + rng() ** 2 * (19 * y + 9),
      tint: rng(),
      phase: rng() * 8,
    }
  })
  const glowColors = night ? ['#efffff', '#a2eafa', '#62d2ff'] : ['#fffbd1', '#ffdf80', '#ffbb77']
  const rippleColors = night ? ['#1c256b', '#abc2ff', '#376fb3'] : ['#542474', '#ffd1cf', '#ac64bf']
  const mirror = new Pixel(w, depth)
  return function water(p: Pixel, time: number) {
    const c = p.ctx
    // Mirror the scene itself, then displace individual scan lines with waves.
    const m = mirror.ctx
    m.setTransform(1, 0, 0, -1, 0, depth)
    m.drawImage(p.canvas, 0, horizon - depth, w, depth, 0, 0, w, depth)
    for (let y = 0; y < depth; y++) {
      const d = y / depth
      const shift =
        (sin(y * 12.37 + time * 1.2) + 0.7 * sin(y * 1.34 + time * 2.8) + 0.6 * cos(y * 4.3 - time * 0.5)) *
        (2 + 9 * d)
      const src = round(clamp(y * 0.92 + shift * 0.56, 0, depth - 1))
      c.drawImage(mirror.canvas, 0, src, w, 1, round(shift), y + horizon, w, 1)
    }
    p.paste(lake, 0, horizon)
    p.rect(0, horizon, w, 1, night ? '#96dffb' : '#ffbd9c')
    for (const v of ripples) {
      const k = sin(time + v.phase)
      c.globalAlpha = 0.14 + (k + 1) * 0.12
      p.rect(
        mod(v.x + time * v.speed, w + 20) - 20,
        horizon + v.y,
        v.len * (1 + k * 0.42),
        1,
        rippleColors[v.tint < 0.48 ? 0 : v.tint < 0.75 ? 1 : 2],
      )
    }
    for (const g of glints) {
      const pulse = sin(time * g.speed + g.phase)
      const y = g.y
      const x = g.x + (2 + y * 7) * cos(time + g.phase)
      const dist = min(1, Math.abs(x) / (radius * 1.28))
      const light = clamp(1.17 - y * 0.98 - dist * 0.64)
      if (light < 0.14) continue
      c.globalAlpha = clamp((pulse + 1.15) * 0.68 * light)
      p.rect(
        sx + x - g.len * 0.5,
        horizon + y * depth,
        max(1, lerp(0.52, 1, pulse) * g.len),
        1,
        glowColors[light > 0.79 ? 0 : light > 0.56 ? 1 : 2],
      )
      if (pulse > 0.98 && light > 0.47 && g.phase < 1.14)
        sparkle(p, sx + x, horizon + y * depth, 1, '#fffddb')
    }
    c.globalAlpha = 1
  }
}
