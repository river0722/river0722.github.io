import { Pixel, PI, abs, clamp, cos, floor, mod, random, round, sin, type Point } from '../pixel'
import type { Land, Live } from './atlas'
import { festoon, lantern, smoke } from './village'

const dark = '#1a1736',
  cinder = '#442749',
  brick = '#773950',
  iron = '#392245'
const garnet = '#b43343',
  scarlet = '#f55236',
  brass = '#ff9d49',
  ivory = '#ffefac'

function bridge(p: Pixel, l: Land, a: number, b: number, y: number, step: number, wide: boolean) {
  const rnd = random(l.seed)
  for (let i = a; i < b; i += step) {
    const mid = i + step / 2,
      radius = round(step * 0.392)
    const edge = wide ? 7 : 5
    for (let j = 0; j < step; j++) {
      const x = i + j
      const arc = abs((x - mid) / radius)
      const drop = arc > 1 ? 100 : round((1 - Math.sqrt(1 - arc * arc)) * radius)
      const end = Math.min(l.horizon + 16, y + edge + drop)
      p.rect(x, y, 1, end - y, dark)
      p.rect(x, y + 1, 1, end - y - 6, cinder)
      if (end < l.horizon + 10) {
        p.rect(x, end - 4, 1, 2, brick)
        if (j % 4 === 1) p.rect(x, end - 5, 1, 4, iron)
      }
      for (let k = y + 4; k < end - 7; k += 3) {
        if ((j + floor(k / 3) * 2) % 5 === 1 || rnd() < 0.06) p.rect(x, k, 1, 2, brick)
      }
    }
    p.rect(i - 6, y + 8, 12, 3, dark)
    p.rect(i - 4, y + 12, 1, Math.max(0, l.horizon - y - 14), brick)
    p.rect(i - 6, l.horizon - 2, 12, 2, iron)
    p.rect(i - 7, l.horizon - 2, 14, 9, dark)
    p.rect(i - 8, l.horizon + 4, 16, 3, dark)
    p.rect(i - 10, l.horizon + 7, 20, 1, l.sky[2])
    if (i >= 0 && i < l.w) lantern(p, i, y + 4, 1)
  }
  p.rect(a, y - 2, b - a, 3, dark)
  p.rect(a, y - 2, b - a, 1, brass)
  for (let k = a; k < b; k += 5) p.rect(k, y - 4, 1, 4, dark)
  p.rect(a, y - 5, b - a, 1, dark)
}

function heritageTrain() {
  const p = new Pixel(178, 32)
  p.rect(2, 25, 173, 3, dark)
  p.rect(5, 11, 22, 14, dark)
  p.rect(5, 12, 21, 9, iron)
  p.rect(5, 12, 20, 1, '#9d5362')
  p.rect(5, 20, 24, 2, scarlet)
  p.rect(9, 5, 5, 9, dark)
  p.rect(8, 4, 7, 3, dark)
  p.rect(8, 4, 7, 1, scarlet)
  p.oval(19, 11, 3, 3, dark)
  p.rect(23, 7, 16, 18, dark)
  p.rect(24, 8, 14, 16, garnet)
  p.rect(21, 6, 20, 3, dark)
  p.rect(21, 6, 20, 1, brass)
  for (let j = 0; j < 2; j++) p.rect(26 + j * 6, 10, 4, 6, ivory)
  p.rect(24, 18, 14, 1, brass)
  for (const i of [16, 28, 36]) {
    p.oval(i, 26, 5, 5, dark)
    p.oval(i, 26, 3, 3, garnet)
    p.dot(i, 26, brass)
  }
  p.rect(4, 24, 35, 1, scarlet)
  p.rect(4, 17, 3, 5, brass)
  p.glow(4, 18, 7, brass, 0.76)
  p.rect(4, 17, 2, 3, '#fffee3')
  for (let i = 0; i < 4; i++) {
    const x = 43 + i * 34
    p.rect(x, 12, 32, 16, dark)
    p.rect(x + 1, 13, 30, 13, garnet)
    p.rect(x + 1, 15, 30, 7, '#c67550')
    p.rect(x + 1, 11, 30, 3, dark)
    p.rect(x + 3, 10, 26, 1, '#845467')
    p.rect(x + 1, 23, 30, 1, brass)
    p.rect(x + 1, 21, 30, 1, scarlet)
    for (let k = 0; k < 5; k++) {
      p.rect(x + 2 + 6 * k, 15, 5, 6, iron)
      p.rect(x + 2 + 6 * k, 16, 4, 4, (i + k) % 3 === 1 ? '#f8a355' : ivory)
      p.glow(x + 4 + 6 * k, 17, 4, brass, 0.4)
    }
    p.rect(x + 2, 28, 7, 4, dark)
    p.rect(x + 23, 28, 7, 4, dark)
  }
  return p
}

function cable(l: Land, p: Pixel): Live {
  const { w, x, horizon } = l
  const left = round(w * 0.19),
    right = round(w * 0.93)
  const height = (a: number) =>
    round(horizon - 56 + ((a - left) * 8) / w + 14 * sin(((a - left) / (right - left)) * PI))
  for (const a of [left, right]) {
    const top = height(a)
    for (const d of [-1, 1]) {
      p.line(a + d * 2, top - 3, a + 11 * d, horizon + 6, dark, 2)
      for (let k = 0; k < 4; k++)
        p.line(a + d * (k * 2 + 3), top + 11 * k, a - d * (k * 2 + 4), top + 11 * (k + 1), dark)
    }
    p.rect(a - 8, top - 3, 17, 4, dark)
    p.rect(a - 8, top - 3, 17, 1, '#fff4df')
    lantern(p, a, top - 6, 1)
  }
  for (let j = 0; j < w; j++) {
    p.dot(j, height(j), dark)
    p.dot(j, height(j) - 2, iron)
  }
  const car = new Pixel(36, 33)
  car.rect(14, 1, 8, 3, dark)
  car.rect(17, 3, 2, 7, dark)
  car.oval(18, 20, 16, 12, dark)
  car.rect(4, 10, 29, 18, dark)
  car.rect(6, 9, 25, 20, garnet)
  car.rect(6, 9, 25, 2, '#ffdda1')
  car.rect(5, 12, 27, 11, dark)
  for (let k = 0; k < 3; k++) {
    car.rect(7 + k * 8, 13, 7, 8, '#ffb760')
    car.rect(7 + k * 8, 13, 7, 6, ivory)
  }
  car.rect(6, 23, 25, 3, scarlet)
  car.rect(14, 26, 8, 1, ivory)
  return (out, t) => {
    for (let j = 0; j < 2; j++) {
      const u = 0.5 + cos(t * 0.203 + j * PI + 0.65) * 0.43
      const a = round(left + u * (right - left)),
        b = height(a) - 2
      out.paste(car, a - 18, b)
      out.glow(a, b + 15, 18, brass, 0.22)
    }
    out.glow(x, horizon + 4, 18, '#9bc2fe', 0.33)
  }
}

export function transit(p: Pixel, l: Land): Live {
  if (l.place === 'cablecar') return cable(l, p)
  const { x, w, night } = l
  if (l.place === 'arch') {
    const span = l.compact ? 124 : 192,
      y = l.horizon - 14,
      r = span * 0.5
    const left = x - r,
      right = x + r
    bridge(p, l, round(left) - Math.ceil(left / 30) * 30, round(left), y, 30, false)
    bridge(p, l, round(right), w, y, 30, false)
    p.rect(left, y - 2, span, 4, dark)
    let start: Point = [left, y],
      low: Point = [left, y]
    for (let i = 1; i <= 18; i++) {
      const u = i / 18
      const next: Point = [round(left + u * span), round(y - sin(u * PI) * 44)]
      const shoulder: Point = [next[0], round(y - sin(u * PI) * 37)]
      p.line(next[0], next[1], next[0], y, dark)
      p.line(...start, ...shoulder, dark)
      p.line(...start, ...next, dark, 3)
      p.line(...start, ...next, scarlet)
      p.line(...low, ...shoulder, iron, 2)
      p.rect(next[0], y - 2, 1, 2, brass)
      start = next
      low = shoulder
    }
    for (const a of [left, right]) {
      p.rect(a - 6, y - 39, 12, 61, dark)
      p.rect(a - 6, y - 37, 12, 2, brick)
      p.rect(a - 8, y - 41, 16, 4, dark)
      lantern(p, a, y - 43)
    }
    return (out, t) => {
      const u = 0.5 + 0.5 * sin(t * 0.84)
      const a = left + span * u,
        b = y - sin(PI * u) * 44
      out.glow(a, b, 14, brass, 0.8)
      out.rect(a - 2, b - 2, 5, 5, ivory)
      out.rect(a, b - 5, 1, 11, '#fff')
      out.rect(a - 5, b, 11, 1, '#fff')
    }
  }
  const y = l.horizon - 20,
    step = l.compact ? 38 : 49
  bridge(p, l, round(x / step) * step - step * (Math.ceil(x / step) + 1), w + step, y, step, false)
  const train = heritageTrain()
  for (let k = -1; k < 2; k++) {
    const a = x + k * 112
    if (a < 12 || a > w - 14) continue
    p.rect(a, y - 31, 2, 30, dark)
    p.rect(a - 2, y - 32, 6, 2, dark)
    lantern(p, a, y - 32, 1)
    festoon(p, [a, y - 31], [a + 112, y - 31], 13)
  }
  return (out, t) => {
    const stride = clamp(w * 0.74, 232, 440)
    const first = mod(x - 63 - t * 12, stride) - stride
    for (let dx = first; dx < w; dx += stride) {
      if (dx < -179) continue
      const a = round(dx)
      smoke(out, a + 11, y - 30, t, night, 1.95)
      out.paste(train, a, y - 33)
      out.rect(a + 14, y - 8 + sin(t * 3) * 1.9, 23, 1, '#e0805e')
      out.glow(a + 4, y - 15, 14, '#ffb34b', 0.45)
    }
  }
}
