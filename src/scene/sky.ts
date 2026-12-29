import {
  Pixel,
  abs,
  clamp,
  cos,
  floor,
  lerp,
  max,
  mix,
  mod,
  random,
  round,
  sin,
  sparkle,
  type Random,
} from './pixel'
import type { Layout } from './layout'

function skyBackdrop(l: Layout) {
  const { w, h, sx, sy, radius, horizon, night } = l
  const p = new Pixel(w, h)
  p.rect(
    0,
    0,
    w,
    h,
    p.gradient(
      0,
      horizon,
      night
        ? [
            [0, '#080c2d'],
            [0.26, '#161955'],
            [0.49, '#253586'],
            [0.8, '#397fbc'],
            [1, '#7fbcde'],
          ]
        : [
            [0, '#1a1a50'],
            [0.24, '#38328c'],
            [0.5, '#7251bf'],
            [0.7, '#c565b8'],
            [0.86, '#ff8897'],
            [1, '#ffb084'],
          ],
    ),
  )

  // Haze scattered around the setting sun.
  p.glow(sx, sy + h * 0.12, h * 0.62, night ? '#6374ff' : '#ff7274', 0.73, 0.7)
  p.glow(sx, sy + radius * 0.74, h * 0.4, night ? '#44d7fa' : '#ffb063', 0.85, 0.68)
  p.glow(sx, sy + radius * 0.76, h * 0.226, night ? '#61bffc' : '#ffdf78', 0.95, 0.75)
  p.glow(sx, sy, radius * 1.82, night ? '#8edcff' : '#ffe5a1', 0.8)
  if (night) {
    const rng = random(7)
    // Parallel, wispy curtains of an aurora.
    for (let x = 0; x < w; x++) {
      const y = h * (0.36 - sin(x * 0.014 + 0.7) * 0.053 + cos(x * 0.035) * 0.009)
      const len = h * (0.24 + cos(x * 0.022) * 0.081 + rng() * 0.04)
      p.ctx.globalAlpha = clamp(0.34 + 0.21 * sin(x * 0.035) + rng() * 0.09) * clamp((x / w - 0.1) * 3)
      p.rect(
        x,
        y - len,
        1,
        len + 7,
        p.gradient(y - len, y + 7, [
          [0, '#254fc400'],
          [0.45, '#39d7ed33'],
          [0.84, '#24fae89e'],
          [0.94, '#58f5e56a'],
          [1, '#69eaff00'],
        ]),
      )
    }
    p.ctx.globalAlpha = 1
  }
  p.oval(
    sx,
    sy,
    radius,
    radius,
    p.gradient(
      sy - radius,
      sy + radius,
      night
        ? [
            [0, '#ffffff'],
            [0.6, '#e0f8ff'],
            [1, '#a2e0fb'],
          ]
        : [
            [0, '#fffdeb'],
            [0.5, '#fffac9'],
            [1, '#ffe995'],
          ],
    ),
  )
  if (night) {
    for (const [x, y, r] of [
      [-0.4, -0.4, 0.25],
      [0.15, 0.58, 0.2],
      [-0.55, -0.18, 0.12],
      [0.6, -0.23, 0.19],
      [-0.37, 0.3, 0.12],
    ]) {
      p.oval(sx + x * radius, sy + y * radius, r * radius, r * radius, '#71c6f933')
    }
  }

  // Long sunlit gaps in the atmosphere.
  const rng = random(238)
  for (let i = 0; i < 55; i++) {
    const x = rng() * w
    const y = sy + radius * (0.38 + rng() ** 0.7 * 1.6)
    const len = rng() * rng() * w * 0.095 + 1
    const color = mix(
      night ? '#687ec6' : '#ff9b85',
      night ? '#ade5ff' : '#fffbb6',
      1 - (abs(sx - x) / w) * 3.3,
    )
    p.ctx.globalAlpha = 0.12 + rng() * 0.38
    p.rect(x, y, len, 1, color)
  }
  p.ctx.globalAlpha = 1
  return p
}

// Each bank has only four opaque colours. Rasterising the small index map
// directly avoids a GPU readback and a compositing pass for every cloud.
function cloudMask(w: number, h: number, pad: number) {
  const cells = new Uint8Array(w * h)
  let shading = false
  function span(x: number, y: number, width: number, colour: number) {
    const row = y + pad
    if (row < 0 || row >= h) return
    const start = row * w + max(x + pad, 0)
    const end = row * w + Math.min(w, x + pad + width)
    if (shading) {
      for (let i = start; i < end; i++) if (cells[i]) cells[i] = colour
    } else if (end > start) cells.fill(colour, start, end)
  }
  return {
    oval(x: number, y: number, rx: number, ry: number, colour: number) {
      const radius = round(ry)
      for (let i = -radius; i <= radius; i++) {
        const reach = round(Math.sqrt(1 - (i / (radius + 0.4)) ** 2) * rx)
        span(round(x) - reach, round(y) + i, 2 * reach + 1, colour)
      }
    },
    shade() {
      shading = true
    },
    span,
    finish(colours: string[], light: string, direction: number, thick: boolean) {
      const output = new Pixel(w, h)
      const data = output.ctx.createImageData(w, h)
      const pixels = data.data
      const hi = parseInt(light.slice(1), 16)
      const palette = colours.map((value) => {
        const c = parseInt(value.slice(1), 16)
        return [0, 0.4, 0.9].map((amount) => {
          const channel = (shift: number) => lerp((c >> shift) & 255, (hi >> shift) & 255, amount)
          return [channel(16), channel(8), channel(0)]
        })
      })
      const step = w + direction
      for (let i = 0; i < cells.length; i++) {
        if (!cells[i]) continue
        const edge = !cells[i + step] ? 2 : thick && !cells[i + step * 2] ? 1 : 0
        const ink = palette[cells[i] - 1][edge]
        pixels[i * 4] = ink[0]
        pixels[i * 4 + 1] = ink[1]
        pixels[i * 4 + 2] = ink[2]
        pixels[i * 4 + 3] = 255
      }
      output.ctx.putImageData(data, 0, 0)
      return output
    },
  }
}

/** A bank is made of cumulus lobes and two tiers of smaller wisps.
 *  Build a single silhouette, then light its exposed, sun-facing edges. */
function bank(
  p: Pixel,
  l: Layout,
  rng: Random,
  cx: number,
  cy: number,
  width: number,
  height: number,
  deep: boolean,
) {
  const { night, sx, sy, h } = l
  const pad = p.width / 2 - l.w / 2
  const dir = cx < sx ? 1 : -1
  const rw = round(width * 0.5)
  const rh = round(height)
  const left = round(cx - rw)
  const bot = round(cy)
  const extra = round(rh * 0.64 + rw * 0.12)
  const bx = round(rw * 2.4) + extra * 2
  const by = round(rh * 1.7 + 10) + extra

  const cloud = cloudMask(bx, by, extra)
  const lobes: [number, number, number, number][] = []
  const count = max(4, round(width / (height * 0.46)))
  const peak = rng() * 0.26 + 0.37

  for (let i = 0; i < count; i++) {
    const t = (i + 0.2 + rng() * 0.6) / count
    const x = round(rw * 2 * t)
    const shape = max(0.08, 1 - abs(t - peak) * 1.9) ** 0.72
    const ry = (0.33 + rng() * 0.38) * rh * shape
    const rx = (0.6 + rng() * 0.75) * ry + (width / count) * 0.68
    lobes.push([x, rh - ry * 0.7, rx, ry])
    for (let j = 0; j < 4; j++) {
      const tx = x + rx * (rng() - 0.5) * 1.9
      const dy = 0.55 - ((tx - x) / rx) ** 2 * 0.4
      const r = (0.17 + rng() * 0.38) * ry + 0.6
      lobes.push([tx, rh - ry * (0.76 + dy), r * 1.4, r])
    }
  }

  const dist = abs(sy - bot) / h
  const depth = clamp(dist * 2.5 + (deep ? 0.33 : 0))
  const core = mix(night ? '#5264b4' : '#fb8196', night ? '#121745' : '#3e2986', depth)
  const shade = mix(core, night ? '#141f54' : '#39257d', 0.47)
  const base = mix(core, shade, 0.48)
  const highlights = mix(night ? '#87dafa' : '#ffcf87', night ? '#485594' : '#d561ab', depth)
  const mid = mix(core, highlights, deep ? 0.12 : 0.32)

  // Shapes toward the horizon are flatter, with torn edges at cloud level.
  for (const [x, y, rx, ry] of lobes) {
    cloud.oval(x + rw * 0.16, y + rh * 0.32, rx, ry, 1)
  }
  for (let j = 0; j < 24; j++) {
    const x = rng() * 2.05 * rw + rw * 0.04
    const y = rh * (1.07 + rng() * 0.32)
    const r = (0.08 + rng() * 0.36) * rw
    cloud.oval(x, y, r, rh * rng() * 0.07, 1)
  }
  cloud.shade()
  for (const [x, y, rx, ry] of lobes) {
    const k = rng()
    cloud.oval(x + rw * 0.16 - dir * rx * 0.12, y + rh * 0.29 - ry * 0.13, rx, ry * 0.93, k < 0.46 ? 2 : 3)
  }
  for (const [x, y, rx, ry] of lobes) {
    if (rng() > 0.74) continue
    cloud.oval(
      x + rw * 0.16 - dir * rx * 0.31,
      y + rh * 0.32 - ry * 0.21,
      rx * 0.96,
      ry * 0.9,
      rng() > 0.52 ? 4 : 1,
    )
  }
  for (let i = 0; i < rw * 0.8; i++) {
    const x = rng() * (bx - 2 * extra)
    const y = rng() * rh * 0.65 + rh * 0.85
    const r = rng() ** 2 * rw * 0.26 + 1
    cloud.span(round(x), round(y), round(r), rng() > 0.4 ? 2 : 1)
  }
  const lit = cloud.finish([base, core, mid, shade], highlights, dir, rh >= 8)
  p.paste(lit, left + pad - rw * 0.16 - extra, bot - rh * 1.32 - extra)
}

function* clouds(l: Layout, deep: boolean) {
  const { w, h, sx, sy, night, portrait } = l
  const offset = 55
  const p = new Pixel(w + offset * 2, h)
  const rng = random(deep ? 71 : 2505)
  // Keep the inner valley open. Scale the left edge independently on phones.
  const banks = deep
    ? [
        [0.998, 0.39, 0.41, 0.136],
        [0.928, 0.43, 0.264, 0.06],
        [1.045, 0.285, 0.255, 0.117],
        [0.869, 0.475, 0.21, 0.036],
        [0.02, 0.511, 0.33, 0.078],
        [-0.036, 0.402, 0.22, 0.104],
        [0.05, 0.545, 0.43, 0.051],
        [0.307, 0.588, 0.187, 0.026],
      ]
    : [
        [0.826, 0.17, 0.185, 0.021],
        [0.63, 0.333, 0.128, 0.018],
        [0.95, 0.226, 0.39, 0.052],
        [0.77, 0.404, 0.202, 0.022],
        [0.905, 0.367, 0.308, 0.045],
        [0.538, 0.508, 0.137, 0.023],
        [0.347, 0.46, 0.405, 0.042],
        [0.183, 0.34, 0.32, 0.037],
        [0.009, 0.3, 0.34, 0.06],
        [0.352, 0.568, 0.29, 0.04],
        [0.172, 0.57, 0.36, 0.07],
        [0.81, 0.564, 0.26, 0.045],
        [0.867, 0.528, 0.25, 0.029],
        [0.76, 0.587, 0.29, 0.013],
        [0.643, 0.543, 0.119, 0.009],
      ]

  let batch = 0
  for (const [x, y, width, height] of banks) {
    const cx = w * x
    const cy = h * (y + portrait * (x > 0.5 ? 0.075 : 0.118))
    if (abs(cy - sy) < 8 && abs(cx - sx) < w * 0.11) continue
    p.ctx.globalAlpha = deep ? 1 : clamp(y * 1.82 - 0.12, 0.25, 0.93)
    bank(p, l, rng, cx, cy, w * width, h * height * (1 - portrait * 0.47), deep)
    if (++batch % 4 === 0) yield
  }
  if (!deep) {
    for (let i = 0; i < 145; i++) {
      const x = rng() * (w + 65) - 35
      const y = h * (0.126 + rng() ** 0.54 * 0.484 + portrait * 0.082)
      const d = abs(sy - y) / h
      const len = (rng() ** 2 * 0.073 + 0.003) * w
      p.ctx.globalAlpha = (0.07 + rng() * 0.34) * clamp(1.32 - d * 3.3)
      const hue = mix(night ? '#9edfff' : '#ffd19b', night ? '#3e64b1' : '#ef67a4', d * 5)
      if (abs(x - sx) < l.radius * 1.4 && abs(y - sy) < l.radius * 0.75) continue
      p.rect(x + offset, y, len, 1, hue)
      if (len > 12) p.rect(x + offset + 4, y - 1, len * 0.48, 1, hue)
    }
  }
  p.ctx.globalAlpha = 1
  return p
}

export function* prepareSky(l: Layout) {
  const { w, h, sy, sx, radius, night } = l
  const background = skyBackdrop(l)
  yield
  const high = yield* clouds(l, false)
  const lower = yield* clouds(l, true)
  const rnd = random(722)
  const stars = Array.from({ length: round((w * h) / (night ? 358 : 810)) }, () => ({
    x: round(rnd() * w),
    y: round(rnd() ** 1.16 * sy),
    r: rnd() ** 3,
    phase: rnd() * 8,
    speed: rnd() + 0.74,
  }))
  return function render(p: Pixel, time: number, dx: number, dy: number) {
    p.paste(background)
    const c = p.ctx
    for (const s of stars) {
      if (abs(s.x - sx) < radius * 1.24 && abs(s.y - sy) < radius * 1.33) continue
      const power = (cos(time * s.speed + s.phase) + 1) * 0.5
      c.globalAlpha =
        clamp((1 - s.y / sy) * (night ? 1.75 : 1.35)) * (0.33 + power * 0.57) * (s.y < h * 0.1 ? 0.7 : 1)
      const x = s.x + dx * 0.08,
        y = s.y + dy * 0.08
      if (s.r > 0.812) {
        sparkle(p, x, y, 1 + power, '#fff8d4')
        if (power > 0.8) p.glow(x, y, 5, '#ffbd92', 0.35)
      } else p.dot(x, y, s.r > 0.24 ? '#fdf8ee' : '#bccbff')
    }
    c.globalAlpha = 1
    // A shooting star leaves a short, tapering trail.
    for (let i = 0; i < (night ? 3 : 2); i++) {
      const t = mod(time + 5.84 * i + 0.5, 11.7)
      const pass = floor((time + 5.84 * i + 0.5) / 11.7)
      if (t > 1.34) continue
      const mx = w * (0.57 + mod(pass * 3 + i * 7 + 2, 10) * 0.042)
      const my = h * (0.072 + mod(pass * 5 + i * 3, 8) * 0.022)
      for (let j = 0; j < 56; j++) {
        const progress = t - j * 0.008
        if (progress < 0) break
        c.globalAlpha = clamp(1 - j / 56) ** 2 * clamp(1.32 - t) * 0.96
        p.dot(mx - progress * 94, my + progress * 52, '#fff7e2')
        if (j === 0) sparkle(p, mx - progress * 94, my + progress * 52, 1, '#ffffff')
      }
    }
    c.globalAlpha = 1
    p.paste(high, -55 + sin(time * 0.047) * 24 + dx * 0.25, dy * 0.2)
    p.paste(lower, -55 + sin(time * 0.058) * 34 + dx * 0.52, dy * 0.52)
  }
}
