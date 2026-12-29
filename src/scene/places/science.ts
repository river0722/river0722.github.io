import { Pixel, PI, cos, sin, round, random, mod, mix, sparkle, type Point } from '../pixel'
import type { Land, Live } from './atlas'
import { bank } from './backdrop'
import { pane, smoke, lantern, festoon } from './village'

const blue = '#3c4e82',
  indigo = '#2b2756',
  black = '#151434',
  cyan = '#75ffff',
  white = '#fffad8',
  gold = '#ffb356'
const copper = '#de6744',
  rust = '#8c3745'

function dome(p: Pixel, x: number, y: number, r: number, glass = false) {
  const body = glass ? '#4994a8' : '#514780'
  p.oval(x, y, r + 2, r + 2, black)
  p.oval(
    x,
    y,
    r,
    r,
    p.gradient(y - r, y, [
      [0, glass ? '#8df3dc' : '#a3a5d6'],
      [0.37, body],
      [1, indigo],
    ]),
  )
  for (let i = -3; i <= 3; i++) {
    const ratio = i / 3.8
    const points: Point[] = [],
      edge: Point[] = []
    for (let k = 0; k <= 15; k++) {
      const a = (k * PI) / 30,
        dx = round(r * ratio * sin(a)),
        dy = round(r * cos(a))
      points.push([x + dx, y - dy])
      edge.push([x + dx + 1, y - dy])
    }
    p.stroke(points, indigo)
    p.stroke(edge, glass ? '#a8f6d3' : '#827fc1')
  }
  p.rect(x - r - 2, y, r * 2 + 5, r + 3, black)
  p.rect(x - r, y + 4, r * 2 + 1, r - 4, blue)
  p.rect(x - r, y + 2, r * 2 + 1, 1, glass ? cyan : gold)
  p.rect(x + r * 0.5, y + 3, r * 0.5, r - 3, indigo)
  for (let i = -r + 4; i <= r - 5; i += 7) pane(p, x + i, y + 8, 3, 6)
  if (glass) {
    const rng = random(x * y)
    for (let i = 0; i < 12; i++) {
      const dx = round((rng() - 0.5) * r * 1.56),
        dy = 3 + rng() * r * 0.46
      p.line(x + dx, y, x + dx, y - dy, '#133652', 2)
      for (let k = 0; k < 5; k++)
        p.oval(x + dx + (k % 2 ? 1 : -1) * 2, y - dy + k * 1.6, 2, 2, i % 3 ? '#195666' : '#349577')
      p.rect(x + dx, y - dy, 2, 2, i % 2 ? gold : '#ff77a1')
    }
    for (const k of [-1, 0, 1]) p.rect(x + k * r * 0.66, y - r * 0.63, 1, r * 0.63, cyan)
    p.glow(x, y + 2, r * 1.3, cyan, 0.24)
  }
}

function telescope(p: Pixel, x: number, y: number) {
  // A brass refractor with a violet lens and a slit following the dome.
  p.line(x + 5, y + 11, x + 12, y - 20, black, 6)
  p.line(x + 13, y - 18, x + 5, y + 10, '#775b8b', 2)
  const at = (d: number, f: number): Point => [x - d * 0.858 - f * 0.51, y - d * 0.51 + f * 0.858]
  function piece(from: number, to: number, width: number, base: string, lit: string) {
    p.poly([at(from, -width), at(to, -width), at(to, width), at(from, width)], black)
    p.poly(
      [at(from + 1, 1 - width), at(to - 1, 1 - width), at(to - 1, width - 2), at(from + 1, width - 2)],
      base,
    )
    p.line(...at(from, 2 - width), ...at(to, 2 - width), lit, 2)
  }
  piece(-9, 38, 8, copper, gold)
  piece(-9, -3, 9, blue, cyan)
  piece(7, 13, 9, indigo, white)
  piece(20, 37, 10, '#8a5789', gold)
  piece(32, 41, 12, indigo, gold)
  p.line(...at(39, -7), ...at(39, 7), cyan, 2)
  p.glow(...at(40, 1), 16, cyan, 0.53)
  p.oval(x + 2, y + 4, 6, 6, black)
  p.oval(x + 2, y + 4, 4, 4, gold)
  p.oval(x + 2, y + 4, 2, 2, rust)
}

function mast(p: Pixel, x: number, y: number, h: number) {
  p.rect(x, y - h, 1, h, black)
  for (const d of [-1, 1]) {
    p.line(x, y - h + 6, x + 8 * d, y, black, 2)
    for (let k = 0; k < 5; k++) {
      const v = (h - 9) / 5
      p.line(x + d * (k + 1), y - h + 10 + v * k, x - d * (k + 2), y - h + 10 + v * (k + 1), indigo)
    }
  }
  p.rect(x - 3, y - h + 10, 8, 2, rust)
  p.rect(x - 6, y - h + 20, 14, 2, rust)
  lantern(p, x, y - h, 1)
}

function factory(p: Pixel, x: number, y: number, w: number, h: number) {
  p.rect(x - w / 2, y - h, w, h, black)
  p.rect(x - w / 2 + 2, y - h + 3, w - 4, h - 4, indigo)
  for (let i = -w / 2 + 4; i < w / 2 - 5; i += 6) pane(p, x + i, y - h + 5, 3, 4)
  p.rect(x - w / 2, y - h, w, 1, copper)
  p.rect(x - w / 2 + 1, y - 4, w - 2, 2, black)
}

function forge(p: Pixel, l: Land): Live {
  const { x, y, night } = l
  bank(p, l, x, y, 92, 112)
  for (let i = 0; i < 4; i++) {
    const a = x + 32 + i * 11,
      b = y - [46, 35, 41, 29][i]
    p.rect(a, b, 8, y - b, black)
    p.rect(a + 1, b + 2, 4, y - b - 3, indigo)
    p.rect(a + 1, b + 3, 6, 3, copper)
    p.rect(a + 1, b + 9, 6, 2, rust)
    p.rect(a - 1, b, 10, 2, rust)
  }
  factory(p, x + 42, y, 54, 22)
  factory(p, x - 48, y, 32, 16)
  p.rect(x - 32, y - 6, 36, 7, black)
  p.rect(x - 26, y - 14, 24, 9, indigo)
  p.rect(x - 26, y - 13, 24, 2, copper)
  for (let i = 0; i < 6; i++) {
    p.rect(x + 6 + i * 6, y - 5, 5, 8, black)
    p.rect(x + 6 + i * 6, y - 6, 5, 1, gold)
  }
  return (out, t) => {
    smoke(out, x + 36, y - 46, t, night)
    smoke(out, x + 58, y - 41, t + 3, night)
    const node: Point = [x - 14, y - 16],
      a: Point = [x - 30 + 5 * sin(t), y - 46 + 3 * cos(t)],
      b: Point = [x - 1 + 2 * sin(t), y - 58 + 4 * cos(t)],
      end: Point = [x + 15 + 10 * sin(t), y - 21 + 4 * cos(t * 2)]
    function limb(u: Point, v: Point, d: number) {
      const bar = (size: number, color: string) =>
        out.line(u[0] - size / 2, u[1] - size / 2, v[0] - size / 2, v[1] - size / 2, color, size)
      bar(d + 4, black)
      bar(d, copper)
      bar(d - 3, gold)
    }
    limb(node, a, 10)
    limb(a, b, 8)
    limb(b, end, 6)
    for (const joint of [node, a, b]) {
      out.oval(...joint, 8, 8, black)
      out.oval(...joint, 6, 6, gold)
      out.oval(...joint, 4, 4, indigo)
      out.oval(...joint, 2, 2, cyan)
    }
    out.oval(...end, 5, 5, black)
    out.rect(end[0] - 1, end[1] + 3, 3, 4, blue)
    out.line(end[0], end[1] + 7, end[0], y - 6, cyan, 1)
    out.glow(end[0], y - 6, 14, cyan, 0.74)
    sparkle(out, end[0], y - 6, 2 + sin(t * 18), white)
    for (let i = 0; i < 7; i++) {
      const s = mod(t * 2 + i / 7, 1)
      out.dot(end[0] + (i - 3) * 4 * s, y - 7 + 8 * s * s - 10 * s, i % 2 ? cyan : white)
    }
  }
}

export function science(p: Pixel, l: Land): Live {
  const { x, y, place, sky } = l
  if (place === 'foundry') return forge(p, l)
  const glass = place === 'garden'
  bank(p, l, x, y, 66, 71, glass)
  if (place === 'observatory' || glass) {
    if (glass) {
      for (const i of [-1, 1]) dome(p, x + i * 37, y - 16, 16, true)
      dome(p, x, y - 31, 31, true)
      p.rect(x - 12, y - 14, 25, 16, black)
      pane(p, x - 8, y - 12, 16, 12)
      for (let i = 0; i < 6; i++) {
        const a = x + (i % 2 ? 1 : -1) * (21 + Math.floor(i / 2) * 15)
        p.rect(a, y - 11, 1, 12, black)
        lantern(p, a, y - 11, 1)
      }
      return (out, t) => {
        for (let i = 0; i < 6; i++) {
          const a = x + sin(i * 8 + t * 0.5) * 45,
            b = y - 28 + cos(i * 5 + t * 0.91) * 30
          out.glow(a, b, 7, cyan, 0.46)
          sparkle(out, a, b, 1 + sin(i * 2 + t * 2), white)
        }
      }
    }
    mast(p, x + 42, y, 48)
    factory(p, x - 33, y, 32, 17)
    factory(p, x + 33, y, 30, 15)
    dome(p, x, y - 26, 26)
    telescope(p, x - 6, y - 41)
    festoon(p, [x - 51, y - 19], [x - 22, y - 28], 7)
    return (out, t) => {
      const a = x - 42,
        b = y - 62
      out.glow(a, b, 12, cyan, 0.42 + 0.2 * sin(t * 1.1))
      sparkle(out, a, b, 2 + sin(t * 2), white)
      out.glow(x + 42, y - 48, 7, '#ff6351', 0.38 + 0.38 * sin(t * 4))
      for (let i = 0; i < 3; i++) {
        const u = mod(t * 0.16 + i * 0.38, 1)
        const xx = a - (u * 97 + 9),
          yy = b - 8 - 15 * sin(u * PI + i * 0.7)
        out.ctx.globalAlpha = sin(u * PI) * 0.85
        out.line(xx, yy, xx - 9, yy - 4, cyan)
        sparkle(out, xx, yy, 1, white)
      }
      out.ctx.globalAlpha = 1
    }
  }
  mast(p, x + 39, y, 64)
  factory(p, x + 26, y, 40, 17)
  factory(p, x - 40, y, 25, 13)
  if (place === 'radio') {
    p.poly(
      [
        [x - 17, y],
        [x - 6, y - 29],
        [x + 3, y - 29],
        [x + 12, y],
      ],
      black,
    )
    p.rect(x - 7, y - 27, 7, 21, blue)
    for (let i = 0; i < 4; i++) pane(p, x - 8 + i * 4, y - 5, 2, 3)
    const bowl: Point[] = []
    for (let i = 0; i < 33; i++) {
      const u = (i * PI) / 32
      bowl.push([x - 7 + cos(u) * 20 + sin(u) * 13, y - 42 - cos(u) * 21 + sin(u) * 14])
    }
    p.poly(bowl, black)
    p.stroke(bowl, black, 3)
    p.stroke(bowl, blue, 2)
    p.line(x - 27, y - 21, x + 13, y - 63, cyan, 2)
    p.line(x - 20, y - 55, x + 10, y - 60, black)
    p.line(x - 20, y - 55, x - 24, y - 25, black)
    p.line(x - 20, y - 55, x + 2, y - 32, black, 3)
    p.oval(x - 20, y - 55, 4, 4, black)
    p.oval(x - 20, y - 55, 2, 2, cyan)
    return (out, t) => {
      for (let i = 0; i < 3; i++) {
        const s = mod(t * 0.48 + i / 3, 1)
        out.ctx.globalAlpha = sin(PI * s)
        for (let k = 0; k <= 26; k++) {
          const a = 3.21 + k * 0.052,
            r = 6 + 23 * s
          out.rect(x - 20 + r * cos(a), y - 55 + r * sin(a), 2, 2, cyan)
        }
      }
      out.ctx.globalAlpha = 1
      out.glow(x - 20, y - 55, 14, cyan, 0.62)
    }
  }
  // A round display set in a gantry. Tick marks light up in boot order.
  const b = y - 33
  p.rect(x - 19, y - 12, 38, 14, black)
  for (let i = 0; i < 7; i++) p.rect(x - 13 + i * 4, y - 5, 2, 4, gold)
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4
    p.oval(x + cos(a) * 29, b + sin(a) * 29, 4, 4, black)
  }
  for (const [r, c] of [
    [30, black],
    [28, blue],
    [27, black],
    [25, cyan],
    [23, indigo],
    [21, black],
  ] as const)
    p.oval(x, b, r, r, c)
  p.oval(
    x,
    b,
    19,
    19,
    p.gradient(b - 19, b + 19, [
      [0, sky[1]],
      [0.65, sky[2]],
      [1, sky[3]],
    ]),
  )
  p.oval(x, b, 7, 7, white)
  p.poly(
    [
      [x - 18, b + 5],
      [x - 12, b - 2],
      [x - 4, b + 6],
      [x + 2, b + 9],
      [x + 14, b - 1],
      [x + 18, b + 4],
      [x + 7, b + 17],
      [x - 7, b + 17],
    ],
    blue,
  )
  p.oval(x, b + 11, 12, 5, indigo)
  p.rect(x - 5, b + 10, 10, 1, cyan)
  return (out, t) => {
    for (let i = 0; i < 28; i++) {
      const a = (i * PI) / 14
      const s = mod(t * 0.39 - i / 28, 1)
      out.rect(x - 1 + cos(a) * 24, b - 1 + sin(a) * 24, 2, 2, mix(cyan, blue, s))
    }
    out.glow(x, b, 31, cyan, 0.26 + 0.16 * sin(t * 2))
  }
}
