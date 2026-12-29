import { Pixel, PI, cos, mod, random, round, sin, type Point } from '../pixel'
import { bank } from './backdrop'
import type { Land, Live } from './atlas'

const flame = '#ffb04e',
  butter = '#fff0a5',
  source = '#fff9cb',
  deep = '#201632'
const roofColors = {
  brick: ['#492039', '#a63744', '#eb6040', '#ffad61'],
  teal: ['#211e43', '#294163', '#3f7e94', '#8ceed4'],
  plum: ['#2f1a41', '#643563', '#ac5080', '#ff9a8b'],
  slate: ['#20183b', '#3d3666', '#595482', '#ffa389'],
}
type Roof = keyof typeof roofColors

export function pane(p: Pixel, x: number, y: number, w: number, h: number, lit = butter) {
  p.rect(x - 1, y - 1, w + 2, h + 3, deep)
  p.rect(x, y, w, h, lit)
  p.rect(x, y, w, 1, flame)
  if (w > 4) p.rect(x + w * 0.5, y, 1, h, '#8c473d')
  if (h > 5) p.rect(x, y + 2, w, 1, '#a95941')
  p.rect(x - 1, y + h, w + 2, 1, '#c47959')
  p.glow(x + w * 0.5, y + h * 0.5, w + 4, flame, 0.38)
}

export function lantern(p: Pixel, x: number, y: number, size = 2) {
  p.rect(x - size, y - size - 1, size * 2 + 1, size * 2 + 3, deep)
  p.rect(x - size, y - size, size * 2 + 1, size * 2, flame)
  p.rect(x - size + 1, y - size + 1, size * 2 - 1, size * 2 - 1, source)
  p.rect(x - size - 1, y - size - 1, 2 * size + 3, 1, deep)
  p.glow(x, y, size * 5, flame, 0.59)
  p.dot(x, y, '#ffffef')
}

export function festoon(p: Pixel, a: Point, b: Point, sag = 5) {
  const distance = b[0] - a[0]
  for (let i = 0; i <= distance; i++) {
    const u = i / distance
    const x = i + a[0],
      y = round((1 - u) * a[1] + u * b[1] + sin(u * PI) * sag)
    p.dot(x, y, deep)
    if (i % 6 === 3) {
      p.rect(x, y + 1, 1, 2, butter)
      p.glow(x, y + 1, 4, flame, 0.6)
      p.dot(x, y + 1, source)
    }
  }
}

export function smoke(p: Pixel, x: number, y: number, t: number, night: boolean, spread = 1) {
  for (let i = 9; i >= 0; i--) {
    const s = mod(t * 0.197 + i * 0.1, 1)
    const r = 1 + s * 3.6
    const a = x + (s * 23 + sin(s * 9 + t) * 2) * spread
    const b = y - s * 19 + sin(s * 5) * 2
    p.ctx.globalAlpha = (1 - s) * 0.62
    p.oval(a, b, r * 1.39, r, night ? '#adbfea' : '#ffd2c4')
  }
  p.ctx.globalAlpha = 1
}

export function cottage(
  p: Pixel,
  x: number,
  y: number,
  w: number,
  h: number,
  pitch: number,
  roof: Roof,
  roofLight = false,
) {
  const [black, shade, tile, edge] = roofColors[roof]
  const left = x - round(w * 0.5),
    right = left + w,
    top = y - h,
    t = top - pitch
  const wood = roofLight ? '#d68d65' : '#89404d'
  p.rect(left - 1, top - 1, w + 2, h + 2, deep)
  p.rect(left, top, w, h, roofLight ? '#ac654b' : '#55304a')
  for (let r = 0; r < h; r += 3) p.rect(left, top + r, w, 1, wood)
  for (const a of [left, left + round(w / 2), right - 2]) {
    p.rect(a, top, 2, h, deep)
    p.rect(a, top, 1, h, '#833e45')
  }
  p.rect(left - 2, y - 2, w + 4, 3, deep)
  p.rect(left - 1, y - 3, w + 2, 1, '#ce8057')
  p.poly(
    [
      [left - 5, top + 2],
      [left + 3, t - 2],
      [right - 7, t - 2],
      [right + 5, top + 2],
    ],
    black,
  )
  for (let r = 0; r < pitch; r++) {
    const f = r / pitch,
      a = round(left + 4 - f * 8),
      b = round(right - 8 + f * 12)
    p.rect(a, t + r, b - a, 1, r === 0 ? edge : r % 4 === 0 ? shade : tile)
    for (let j = a + 2; j < b - 1; j += 5) {
      if ((j + r * 5) % 7 === 1) p.rect(j, t + r, 2, 1, edge)
      else if (r % 4 !== 0) p.dot(j, t + r, shade)
    }
  }
  p.line(right - 7, t, right + 3, top, black, 2)
  p.line(left + 4, t, left - 4, top, edge)
  p.rect(left - 5, top, w + 10, 3, deep)
  p.rect(left - 4, top, w + 7, 1, shade)
  for (let j = left; j < right - 6; j += 10) pane(p, j + 2, top + 5, 5, Math.min(h - 9, 8))
  if (h > 23) for (let j = left; j < right - 6; j += 10) pane(p, j + 2, top + 17, 5, 6)
}

function gable(p: Pixel, x: number, y: number, w: number, h: number, roof: Roof) {
  const [black, shade, tile, edge] = roofColors[roof]
  const a = x - w,
    b = x + w,
    t = y - h
  p.poly(
    [
      [a, t + w],
      [x, t],
      [b, t + w],
      [b, y],
      [a, y],
    ],
    black,
  )
  p.poly(
    [
      [a + 2, t + w],
      [x, t + 3],
      [b - 2, t + w],
      [b - 2, y - 2],
      [a + 2, y - 2],
    ],
    '#97534e',
  )
  for (let i = -w + 2; i < w; i += 3) p.rect(x + i, t + Math.abs(i) + 4, 1, h - Math.abs(i) - 5, '#67344a')
  p.stroke(
    [
      [a - 3, t + w + 2],
      [x, t - 1],
      [b + 3, t + w + 2],
    ],
    deep,
    4,
  )
  p.stroke(
    [
      [a - 3, t + w + 1],
      [x, t - 2],
      [b + 3, t + w + 1],
    ],
    tile,
    2,
  )
  p.line(a - 2, t + w, x, t - 2, edge)
  p.line(x + 1, t - 1, b + 3, t + w + 1, shade)
  p.rect(x - w, y - 2, 2 * w + 1, 3, deep)
  p.rect(x - w, t + w + 5, w * 2, 2, black)
  pane(p, x - 2, t + 7, 5, 6)
  p.rect(x - 4, y - 14, 9, 13, deep)
  p.rect(x - 3, y - 13, 7, 12, shade)
  pane(p, x - 2, y - 12, 5, 6)
  p.dot(x + 2, y - 4, butter)
  p.rect(x - 6, y - 1, 13, 1, '#ab6657')
}

function chimney(p: Pixel, x: number, y: number) {
  p.rect(x - 3, y, 7, 18, deep)
  p.rect(x - 2, y, 3, 18, '#934442')
  for (let i = 0; i < 18; i += 3) p.rect(x - 2, y + i, 3, 1, '#663443')
  p.rect(x - 4, y - 1, 9, 3, deep)
  p.rect(x - 4, y - 1, 9, 1, '#dd8352')
}

function fence(p: Pixel, x: number, y: number, w: number) {
  for (let i = 0; i <= w; i += 6) p.rect(x + i, y - 6, 2, 7, deep)
  p.rect(x - 1, y - 5, w + 3, 2, deep)
  p.rect(x - 1, y - 5, w + 3, 1, '#b0655a')
  p.rect(x - 1, y - 2, w + 3, 1, '#744054')
}

function flag(p: Pixel, x: number, y: number, t: number, color: string) {
  for (let i = 0; i < 14; i++) {
    const v = round(y + sin(t * 3.4 - i * 0.51) * 0.98)
    p.rect(x + i, v, 1, 6, color)
    p.rect(x + i, v, 1, 1, '#ffc572')
    if (i > 3 && i < 9) p.rect(x + i, v + 2, 1, 2, butter)
  }
}

function wheel(p: Pixel, x: number, y: number, t: number, wind = false) {
  const count = wind ? 4 : 10
  const radius = wind ? 29 : 14
  if (!wind) {
    p.oval(x, y, radius + 2, radius + 2, deep)
    p.oval(x, y, radius + 1, radius + 1, '#bc6451')
    p.oval(x, y, radius - 1, radius - 1, '#341e3b')
  }
  for (let i = 0; i < count; i++) {
    const d = (i * PI * 2) / count + t * (wind ? 0.31 : 0.21) + 0.56
    const arm = (a: number, b: number): Point => [x + cos(d) * a + sin(d) * b, y + sin(d) * a - cos(d) * b]
    p.line(x, y, ...arm(radius, 0), deep, wind ? 3 : 2)
    if (wind) {
      p.poly([arm(8, 0), arm(radius + 1, 0), arm(radius + 1, 7), arm(8, 4)], deep)
      p.poly([arm(9, 1), arm(radius, 1), arm(radius, 6), arm(9, 3)], '#ffdda1')
      for (let k = 11; k < radius; k += 4) p.line(...arm(k, 1), ...arm(k, 4), '#c17a55')
    } else p.line(...arm(radius, 0), ...arm(radius, 3), '#f89457', 2)
    p.line(x, y, ...arm(radius, 0), wind ? '#8a4241' : '#8d4041')
  }
  p.oval(x, y, 4, 4, deep)
  p.oval(x, y, 2, 2, flame)
  p.dot(x, y, butter)
}

function openBook(p: Pixel, x: number, y: number) {
  p.rect(x - 12, y - 8, 25, 16, deep)
  p.rect(x - 11, y - 7, 23, 14, '#58234f')
  for (const v of [-1, 1]) {
    p.poly(
      [
        [x, y - 3],
        [x + v * 6, y - 5],
        [x + v * 9, y - 5],
        [x + v * 9, y + 3],
        [x + v * 5, y + 3],
        [x, y + 5],
      ],
      '#ffc068',
    )
    p.poly(
      [
        [x, y - 3],
        [x + v * 6, y - 5],
        [x + v * 8, y - 5],
        [x + v * 8, y + 2],
        [x + v * 4, y + 2],
        [x, y + 4],
      ],
      '#fff9d2',
    )
    p.line(x + v * 2, y - 1, x + v * 6, y - 2, '#f2ab75')
    p.line(x + v * 2, y + 1, x + v * 6, y, '#f2ab75')
  }
  p.rect(x, y - 3, 1, 8, '#da7e45')
  p.glow(x, y, 18, '#ff943b', 0.26)
}

function envelope(p: Pixel, x: number, y: number) {
  p.rect(x - 12, y - 8, 25, 17, deep)
  p.rect(x - 11, y - 7, 23, 15, '#ffeab5')
  for (const v of [-1, 1]) {
    p.line(x + v * 11, y + 6, x, y - 2, '#e98755')
    p.line(x + v * 11, y - 6, x, y + 1, '#c9584c')
  }
  p.oval(x, y + 1, 3, 3, '#da354a')
  p.rect(x - 1, y, 3, 2, '#ffb661')
  p.glow(x, y, 19, '#ff8743', 0.21)
}

function cherry(p: Pixel, x: number, y: number, n: number) {
  const rng = random(n)
  p.rect(x - 2, y - 31, 4, 33, deep)
  for (let i = 0; i < 16; i++) {
    const a = x + (rng() - 0.5) * 37,
      b = y - 25 - rng() * 14
    p.line(x, y - 15, a, b, deep, 2)
    p.oval(a, b, 9, 6, '#65355e')
    p.oval(a - 1, b - 2, 8, 6, '#a94771')
    p.oval(a - 3, b - 4, 6, 4, '#e86f86')
    for (let k = 0; k < 13; k++) p.rect(a - 8 + rng() * 13, b - 7 + rng() * 6, 1 + rng(), 1, '#ffada1')
  }
}

export function village(p: Pixel, l: Land): Live {
  const { x, y, night, place } = l
  if (place === 'windmill') {
    bank(p, l, x, y, 75, 95, true)
    cottage(p, x + 36, y, 34, 16, 12, 'brick')
    p.poly(
      [
        [x - 17, y],
        [x - 9, y - 49],
        [x + 9, y - 49],
        [x + 18, y],
      ],
      deep,
    )
    p.poly(
      [
        [x - 15, y],
        [x - 7, y - 48],
        [x + 7, y - 48],
        [x + 16, y],
      ],
      '#e69a66',
    )
    p.poly(
      [
        [x + 3, y],
        [x + 2, y - 48],
        [x + 7, y - 48],
        [x + 16, y],
      ],
      '#89454d',
    )
    p.poly(
      [
        [x - 17, y - 44],
        [x, y - 61],
        [x + 17, y - 44],
      ],
      deep,
    )
    p.poly(
      [
        [x - 14, y - 45],
        [x, y - 59],
        [x + 12, y - 45],
      ],
      '#bb3f42',
    )
    for (const offset of [8, 20, 34]) pane(p, x - 3, y - offset - 3, 6, 7)
    fence(p, x - 26, y - 17, 51)
    fence(p, x - 60, y, 38)
    fence(p, x + 13, y, 52)
    return (out, t) => wheel(out, x, y - 44, t, true)
  }
  const book = place === 'bookshop',
    post = place === 'post',
    campus = place === 'college'
  const roof = book ? 'teal' : campus ? 'slate' : 'brick'
  const cx = x + (post ? 23 : book ? 19 : 16)
  const top = y - (book ? 66 : 50)
  if (!book) bank(p, l, x, y, 61, 72, true)
  if (campus || book) cherry(p, x + 57, y, l.seed)
  if (!campus) chimney(p, cx, top)
  if (campus) {
    cottage(p, x, y, 109, 25, 9, roof, true)
    cottage(p, x, y, 35, 48, 10, roof, true)
    gable(p, x, y, 14, 48, 'slate')
    p.rect(x - 11, y - 60, 23, 22, deep)
    p.rect(x - 10, y - 59, 21, 21, '#ac6754')
    p.poly(
      [
        [x - 15, y - 59],
        [x, y - 76],
        [x + 15, y - 59],
      ],
      deep,
    )
    p.line(x - 14, y - 59, x, y - 75, '#e28563')
    p.oval(x, y - 49, 9, 9, deep)
    p.oval(x, y - 49, 7, 7, butter)
    p.stroke(
      [
        [x - 3, y - 52],
        [x, y - 49],
        [x + 4, y - 54],
      ],
      deep,
    )
    p.rect(x, y - 80, 1, 8, deep)
    fence(p, x - 43, y, 24)
    fence(p, x + 19, y, 24)
    return (out, t) => flag(out, x + 1, y - 80, t, '#db475a')
  }
  if (book) {
    const pier = x - 69
    p.rect(pier, y - 1, 143, 4, deep)
    p.rect(pier, y - 1, 143, 1, '#df825b')
    for (let i = -65; i <= 71; i += 12) {
      p.rect(x + i - 1, y + 1, 3, 9, deep)
      p.rect(x + i - 1, y + 2, 1, 8, '#824152')
      p.line(x + i, y + 8, x + i + 6, y + 1, deep, 2)
    }
    for (let i = -67; i < -42; i += 8) p.rect(x + i, y - 5, 2, 5, deep)
    cottage(p, x + 8, y - 22, 44, 24, 13, roof, true)
    cottage(p, x + 8, y - 41, 29, 16, 11, roof)
    p.rect(x + 7, y - 74, 2, 8, deep)
    p.rect(x + 6, y - 72, 5, 1, '#ffc56f')
    for (let k = 0; k < 3; k++) {
      const a = y - 23 - k * 17,
        span = 36 - 7 * k
      for (const side of [-1, 1]) {
        const xx = x + 8 + span * side
        p.line(xx - 11 * side, a - 2, xx, a - 7, deep, 3)
        p.line(xx - 11 * side, a - 2, xx, a - 7, '#ed8546')
        lantern(p, xx, a - 1, 1)
      }
    }
    cottage(p, x + 8, y, 58, 20, 11, roof)
    cottage(p, x - 26, y, 22, 14, 8, 'plum')
    p.rect(x + 22, y - 36, 2, 19, deep)
    festoon(p, [x - 9, y - 41], [x + 28, y - 39], 6)
    fence(p, x - 22, y - 22, 57)
    openBook(p, x + 7, y - 36)
    // A warm reading room with individual books on the windowsill.
    pane(p, x + 1, y - 12, 26, 8)
    const colors = ['#9f4962', '#b55834', '#3c4961', '#7f4e46']
    for (let i = 0; i < 22; i++) p.rect(x + 3 + i, y - 6 - (i % 3), 1, 2 + (i % 3), colors[i % 4])
    p.rect(x - 43, y - 40, 2, 41, deep)
    p.rect(x - 45, y - 40, 21, 2, deep)
    p.rect(x - 47, y - 40, 2, 12, deep)
    lantern(p, x - 46, y - 25, 3)
    fence(p, x + 28, y, 27)
    festoon(p, [x - 41, y - 38], [x - 6, y - 48], 9)
  } else {
    cottage(p, x, y, 70, 21, 19, roof, true)
    gable(p, x - 5, y, 16, 47, roof)
    if (post) {
      envelope(p, x - 5, y - 29)
      p.rect(x - 5, y - 64, 2, 16, deep)
      p.rect(x + 40, y - 13, 3, 14, deep)
      p.oval(x + 41, y - 16, 6, 5, '#fb5154')
      p.rect(x + 35, y - 16, 13, 6, '#cc3441')
      p.rect(x + 37, y - 16, 9, 2, deep)
      p.rect(x + 36, y - 11, 11, 1, '#ffae57')
      fence(p, x - 55, y, 27)
    } else {
      // Sawmill, flume and wooden waterwheel.
      cottage(p, x - 34, y, 27, 14, 9, 'slate')
      p.rect(x + 18, y - 26, 47, 5, deep)
      p.rect(x + 19, y - 26, 47, 1, '#ffad68')
      p.rect(x + 56, y - 26, 3, 28, deep)
      p.rect(x + 28, y - 26, 3, 27, deep)
      fence(p, x - 54, y, 24)
    }
    p.rect(x - 48, y - 29, 2, 29, deep)
    festoon(p, [x - 48, y - 29], [x - 17, y - 30], 9)
    festoon(p, [x + 8, y - 28], [x + 44, y - 23], 6)
    lantern(p, x - 47, y - 30)
  }
  lantern(p, x - 14, y - 11)
  lantern(p, x + 12, y - 11)
  return (out, t) => {
    smoke(out, cx, top - 1, t, night)
    if (post) flag(out, x - 3, y - 64, t, '#e64255')
    if (!book && !post) wheel(out, x + 34, y - 10, t)
    out.glow(x - 14, y - 11, 13, flame, 0.33 + 0.16 * sin(t * 2.6))
    if (book) {
      for (let i = 0; i < 12; i++) {
        const u = mod(t * 0.1 + i * 0.127, 1)
        out.rect(x + 54 - 87 * u + sin(t * 1.5 + i) * 6, y - 42 + u * 52 + sin(i) * 6, 2, 1, '#ffb6a7')
      }
    }
  }
}
