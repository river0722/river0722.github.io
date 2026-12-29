import { Pixel, abs, clamp, cos, mod, round, sin, smooth, sparkle } from './pixel'

function canopy(night: boolean) {
  const p = new Pixel(86, 36)
  const ink = night ? '#282354' : '#532044'
  const c = night
    ? ['#ffd777', '#f3b052', '#d78044', '#9e4843']
    : ['#fff293', '#ffcd4f', '#f89435', '#ce503a']
  p.rect(41, 0, 3, 8, ink)
  p.rect(42, 1, 1, 5, '#ffca67')
  for (let i = -41; i <= 41; i++) {
    const x = i + 42
    const u = i / 41
    const top = 5 + round(23 * (1 - Math.sqrt(Math.max(0, 1 - u * u)))) + u * 1.7
    const wave = abs(sin(((i + 42) * Math.PI) / 21))
    const edge = 30 - round(3 * wave) + u * 1.66
    p.rect(x, top - 1, 1, edge - top + 4, ink)
    const side = i < -23 ? 0 : i < 0 ? 1 : i < 24 ? 2 : 3
    p.rect(x, top, 1, edge - top, c[side])
    p.dot(x, top, i < 4 ? '#fff9c5' : '#ffd377')
    p.rect(x, edge - 2, 1, 2, side === 0 ? '#ffcb53' : side === 1 ? '#ff9a3f' : '#d66036')
    p.dot(x, edge, side === 3 ? '#733336' : '#be4d31')
    if (i === -41 || i === 41 || i % 21 === 0) p.rect(x, edge + 2, 1, 2, ink)
  }
  p.poly(
    [
      [42, 5],
      [34, 7],
      [27, 11],
      [21, 19],
      [20, 27],
      [12, 25],
      [7, 26],
      [4, 22],
      [10, 15],
      [18, 10],
      [31, 6],
    ],
    c[1],
  )
  p.poly(
    [
      [42, 5],
      [48, 8],
      [56, 15],
      [61, 22],
      [63, 29],
      [73, 26],
      [80, 28],
      [76, 20],
      [68, 13],
      [54, 7],
    ],
    c[2],
  )
  p.poly(
    [
      [42, 5],
      [39, 8],
      [36, 14],
      [35, 25],
      [24, 27],
      [21, 29],
      [22, 21],
      [28, 12],
      [35, 7],
    ],
    c[0],
  )
  p.poly(
    [
      [42, 5],
      [49, 11],
      [51, 20],
      [52, 26],
      [62, 29],
      [60, 21],
      [55, 14],
      [48, 8],
    ],
    c[1],
  )
  p.stroke(
    [
      [1, 28],
      [4, 20],
      [11, 14],
      [18, 10],
      [30, 6],
      [40, 5],
    ],
    '#fff9ae',
  )
  p.stroke(
    [
      [20, 30],
      [21, 22],
      [25, 15],
      [33, 8],
      [41, 5],
    ],
    '#fffbce',
  )
  p.stroke(
    [
      [63, 31],
      [60, 21],
      [54, 13],
      [46, 7],
      [42, 5],
    ],
    '#d66135',
  )
  p.stroke(
    [
      [42, 6],
      [42, 29],
    ],
    '#eb8039',
  )
  p.stroke(
    [
      [43, 8],
      [44, 26],
    ],
    '#ffe173',
  )
  p.rect(36, 3, 12, 2, ink)
  p.rect(37, 4, 10, 1, '#f77338')
  p.rect(40, 2, 5, 2, ink)
  p.dot(41, 2, '#ffdf7b')
  p.rect(13, 14, 5, 1, '#fff5ba')
  p.rect(26, 18, 2, 1, '#fffefe')
  p.rect(52, 13, 4, 1, '#ffda6b')
  return p
}

function woolHat(night: boolean) {
  const h = new Pixel(35, 26)
  const thread = night ? '#e63551' : '#d73947'
  h.oval(18, 18, 13, 12, '#531c45')
  h.oval(18, 18, 12, 11, thread)
  h.oval(16, 17, 10, 10, '#f55d4a')
  h.oval(13, 16, 7, 8, '#ff8a51')
  h.oval(14, 5, 5, 5, '#81435b')
  h.oval(14, 4, 4, 4, '#ffdda1')
  h.oval(13, 3, 3, 3, '#fff9dd')
  for (let i = -14; i <= 14; i++) {
    const x = 18 + i
    const y = 18 + round(2 * cos(i * 0.15) - i * 0.1)
    h.rect(x, y - 1, 1, 7, '#48214a')
    h.rect(x, y, 1, 5, i > 8 ? '#a43850' : '#dc3545')
    h.rect(x, y, 1, 1, '#ff9656')
    if (i % 3 === 0) h.rect(x, y + 1, 1, 3, '#ff7347')
    if (abs(i) < 12) h.dot(x, y - 5, i % 4 === 0 ? '#fffada' : '#ffce8d')
    if (abs(i) < 10 && i % 4 === 0) h.rect(x, y - 6, 1, 3, '#ffead0')
  }
  return h
}

export function prepareAccessories(night: boolean) {
  const parasol = canopy(night)
  const cap = woolHat(night)
  return {
    umbrella(p: Pixel, x: number, y: number, t: number, rain: number) {
      if (rain < 0.01) return
      const c = p.ctx
      const u = smooth(clamp(rain * 1.19))
      const shift = round(sin(t * 1.4) * 1.25)
      const cx = x + 8 + shift,
        cy = y - 79 + round(3 * rain + cos(t * 1.82) * 0.74)
      c.globalAlpha = smooth(clamp(rain * 2.6))
      p.line(cx, cy + 25, x + 13, y - 7, '#170f31', 3)
      p.line(cx, cy + 25, x + 13, y - 7, '#ec9b62')
      p.line(cx, cy + 24, x + 12, y - 10, '#835974')
      for (const mark of [-40, -21, 21, 40]) {
        p.line(cx + 1, cy + 37, cx + mark * u, cy + 28, '#592346')
      }
      const half = round((0.075 + 0.925 * u) * 43)
      c.drawImage(parasol.canvas, cx - half, cy, 2 * half, 36)
      for (const mark of [-41, -21, 21, 41]) {
        const f = mod(t * 1.46 + mark * 0.21, 1)
        if (f > 0.55) continue
        const px = cx + mark * u + f * 3,
          py = cy + 33 + mark * 0.046 + 34 * f * f
        p.rect(px, py, 1, 1 + f * 4, '#c2e6ff')
      }
      if (sin(t * 4) > 0.3) sparkle(p, cx - 21 * u, cy + 9, 1, '#fffef5')
      c.globalAlpha = 1
    },
    winter(p: Pixel, x: number, y: number, snow: number) {
      if (snow < 0.02) return
      p.ctx.globalAlpha = smooth(clamp(snow * 1.45))
      p.paste(cap, x - 22, y - 58 - round(7 * (1 - snow)))
      p.rect(x + 1, y - 20, 4, 1, '#fffcdd')
      p.rect(x - 11, y - 18, 4, 1, '#ccdeff')
      p.rect(x + 21, y - 17, 6, 1, '#f0fcff')
      p.rect(x + 31, y + 1, 5, 1, '#e9feff')
      p.ctx.globalAlpha = 1
    },
  }
}
