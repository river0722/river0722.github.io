import { paintStamp, templates } from '../../content/stamps'
import { readItem } from '../../session'
import { Pixel, cos, sin, sparkle } from '../pixel'
import type { Land, Live } from './atlas'
import { bank } from './backdrop'
import { science } from './science'
import { transit } from './transit'
import { lantern, village } from './village'
import { water } from './water'

const gold = '#ffce75',
  red = '#d53f4f',
  pear = '#fff2cb',
  wood = '#8e4748',
  ink = '#23183c'

function balloons(l: Land): Live {
  const air = new Pixel(58, 76)
  air.oval(29, 27, 26, 26, ink)
  air.poly(
    [
      [4, 35],
      [54, 35],
      [36, 59],
      [21, 59],
    ],
    ink,
  )
  air.oval(29, 27, 24, 25, red)
  air.poly(
    [
      [6, 34],
      [52, 34],
      [35, 57],
      [22, 57],
    ],
    red,
  )
  air.oval(29, 27, 16, 24, pear)
  air.poly(
    [
      [13, 33],
      [45, 33],
      [34, 57],
      [24, 57],
    ],
    pear,
  )
  air.oval(29, 27, 7, 25, '#fe7051')
  air.poly(
    [
      [22, 31],
      [36, 31],
      [32, 57],
      [26, 57],
    ],
    '#fe7051',
  )
  air.oval(15, 14, 3, 4, '#ffba68')
  for (let i = 0; i < 3; i++) air.oval(14 + 15 * i, 32, 9, 7, ink)
  for (let i = 0; i < 3; i++) air.oval(14 + 15 * i, 31, 8, 6, gold)
  for (const d of [-1, 1]) air.line(29 + d * 8, 56, 29 + d * 6, 69, ink)
  air.rect(21, 56, 17, 4, ink)
  air.rect(22, 66, 15, 7, ink)
  air.rect(23, 67, 13, 4, wood)
  air.rect(21, 66, 17, 1, gold)
  lantern(air, 29, 60, 2)
  return (p, t) => {
    for (let i = 2; i >= 0; i--) {
      const x = l.x + sin(t * 0.46 + i * 6) * 7 - l.w * [0, 0.24, 0.52][i]
      const y = l.y - 34 + sin(t * 0.86 + i * 9) * 3 - [0, 5, -1][i]
      const w = [58, 23, 12][i],
        h = [76, 30, 16][i]
      p.ctx.drawImage(air.canvas, Math.round(x - w / 2), Math.round(y - h / 2), w, h)
      p.glow(x, y + h * 0.3, w * 0.25, '#ffba4c', 0.43 + 0.21 * sin(t * 3.2))
    }
  }
}

function easel(p: Pixel, l: Land): Live {
  const { x, y } = l
  bank(p, l, x, y, 66, 58, true)
  for (const dir of [-1, 1]) {
    p.line(x - 1, y - 67, x - 2 + dir * 23, y - 3, ink, 5)
    p.line(x, y - 67, x - 1 + dir * 23, y - 2, '#b85942', 3)
  }
  p.rect(x - 23, y - 57, 47, 47, ink)
  p.rect(x - 21, y - 55, 43, 43, wood)
  p.rect(x - 19, y - 53, 39, 39, pear)
  p.rect(x - 26, y - 13, 53, 3, ink)
  p.rect(x - 25, y - 13, 51, 1, gold)
  p.rect(x - 3, y - 61, 7, 6, ink)
  p.rect(x - 2, y - 60, 5, 4, gold)
  for (let j = 0; j < 3; j++) {
    const a = x + 31 + j * 6,
      b = y - 23
    p.line(x + 34, y - 4, a, b, ink, 2)
    p.rect(a, b - 3, 3, 5, [gold, red, '#70ffde'][j])
  }
  p.rect(x + 28, y - 13, 14, 14, ink)
  p.rect(x + 29, y - 12, 12, 12, '#6066a5')
  p.rect(x + 30, y - 10, 4, 9, '#8cbfea')
  const sprite = new Pixel(32, 32)
  let last = ''
  return (out, t) => {
    const value = readItem('pixels', templates[0].pixels)
    if (last !== value) {
      sprite.ctx.clearRect(0, 0, 32, 32)
      paintStamp(sprite.ctx, value, 0, 0, 2)
      last = value
    }
    out.paste(sprite, x - 16, y - 49)
    for (let i = 0; i < 4; i++) {
      const a = x - 31 + cos(i + t * 0.79) * 8,
        b = y - 30 + sin(4 * i - t * 0.6) * 23
      sparkle(out, a, b, 1 + cos(i * 8 + t * 2), i % 2 ? gold : pear)
    }
  }
}

function lost(p: Pixel, l: Land): Live {
  const { x, y } = l
  bank(p, l, x, y, 104, 135, true)
  p.rect(x - 4, y - 67, 9, 68, ink)
  p.rect(x - 3, y - 66, 5, 66, wood)
  p.rect(x - 1, y - 66, 1, 66, '#b3574d')
  for (const d of [-1, 1]) {
    const b = y - 39 + d * 10
    p.rect(x - 26, b - 8, 53, 16, ink)
    p.poly(
      [
        [x + 25 * d, b - 8],
        [x + 36 * d, b],
        [x + 25 * d, b + 8],
      ],
      ink,
    )
    p.rect(x - 25, b - 6, 51, 12, wood)
    p.poly(
      [
        [x + 25 * d, b - 6],
        [x + 33 * d, b],
        [x + 25 * d, b + 6],
      ],
      wood,
    )
    p.line(x - 14, b, x + 22 * d, b, gold, 2)
    p.stroke(
      [
        [x + d * 18, b - 4],
        [x + d * 23, b],
        [x + d * 18, b + 4],
      ],
      gold,
      2,
    )
  }
  p.rect(x - 29, y - 68, 32, 3, ink)
  p.rect(x - 25, y - 68, 1, 10, ink)
  lantern(p, x - 25, y - 58, 4)
  return (out, t) => out.glow(x - 25, y - 58, 23, gold, 0.38 + 0.19 * sin(t * 2))
}

export function landmark(p: Pixel, l: Land): Live {
  switch (l.place) {
    case 'millhouse':
    case 'college':
    case 'windmill':
    case 'post':
    case 'bookshop':
      return village(p, l)
    case 'railway':
    case 'cablecar':
    case 'arch':
      return transit(p, l)
    case 'lighthouse':
    case 'sailboat':
    case 'falls':
      return water(p, l)
    case 'easel':
      return easel(p, l)
    case 'balloon':
      return balloons(l)
    case 'sign':
      return lost(p, l)
    default:
      return science(p, l)
  }
}
