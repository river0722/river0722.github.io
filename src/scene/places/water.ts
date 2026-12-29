import { Pixel, sin, cos, mod, random, round, PI, mix } from '../pixel'
import { pine } from '../ridges'
import type { Land, Live } from './atlas'
import { bank } from './backdrop'
import { cottage, festoon, lantern, pane } from './village'

const wine = '#802b44',
  rose = '#e5413f',
  gold = '#ffd16d',
  pale = '#ffeac0',
  black = '#141331'

function falls(p: Pixel, l: Land): Live {
  const { x, y, sky, w, seed, night } = l
  const rnd = random(seed)
  const a = x - 5,
    top = y - 49
  const water = night ? '#70c9fa' : '#7fc1ea'
  for (let i = x - 52; i < w; i++) {
    const left = Math.max(0, (x - i - 28) / 24)
    const b = round(top + left * left * 56 + Math.min(0, x - i + 33) * 0.22 + sin(i * 0.15) * 1.7)
    p.rect(i, b, 1, y - b + 6, sky[6])
    if (rnd() > 0.47) p.rect(i, b + 1, 1, 3 + rnd() * 32, sky[5])
    p.rect(i, b, 1, 2 + rnd() * 4, mix(sky[2], sky[5], 0.5))
    if ((i < x - 26 || i > x + 15) && rnd() > 0.59)
      pine(p, i, b + 1, 8 + rnd() ** 2 * 34, rnd, black, sky[4], -1)
  }
  for (let i = -17; i <= 17; i++) {
    const b = round(top - 2 + sin((a + i) * 0.15) * 1.7)
    p.rect(a + i, b, 1, y + 5 - b, water)
    p.rect(a + i, b, 1, 1 + rnd() * 5, '#e0ffff')
    p.rect(a + i, y + 1, 1, rnd() * 5, '#dfffff')
    if (rnd() > 0.59) p.rect(a + i, b + 8, 1, 30 + rnd() * 11, '#567cd0')
  }
  p.rect(x + 11, top - 1, 33, 2, black)
  cottage(p, x + 28, top - 2, 22, 13, 8, 'brick')
  const bridge = y - 24
  festoon(p, [x - 44, bridge - 5], [x + 34, bridge - 5], 9)
  for (let i = 0; i <= 78; i++) {
    const b = round(bridge + sin((i / 78) * PI) * 9)
    p.rect(x - 44 + i, b, 1, 3, black)
    if (i % 4 === 0) p.rect(x - 44 + i, b - 5, 1, 8, wine)
  }
  p.oval(a, y + 5, 34, 3, water)
  return (out, t) => {
    for (let i = 0; i < 33; i++) {
      const u = mod(i * 0.617 + t * (0.66 + (i % 5) * 0.077), 1)
      const b = top + 1 + u * u * 49
      out.rect(a - 16 + i, b, 1, 1 + u * 6, i % 2 ? '#cffaff' : '#ffffff')
    }
    for (let i = 0; i < 30; i++) {
      const v = i * 0.69 + t * 3
      out.oval(
        a + cos(i * 33) * 22 + sin(v) * 4,
        y + 3 + sin(v) * 2,
        3,
        2,
        i % 3 === 0 ? '#a7e0ff' : '#e2ffff',
      )
    }
    out.glow(a, y + 2, 42, '#c2faff', 0.48, 0.43)
  }
}

function sail(p: Pixel, x: number, y: number) {
  p.poly(
    [
      [x - 39, y - 10],
      [x + 38, y - 10],
      [x + 27, y],
      [x - 27, y],
    ],
    black,
  )
  p.rect(x - 37, y - 9, 72, 2, '#b35e48')
  p.rect(x - 30, y - 4, 60, 1, '#e88c43')
  p.rect(x - 2, y - 69, 2, 60, black)
  p.poly(
    [
      [x - 5, y - 65],
      [x - 5, y - 13],
      [x - 35, y - 13],
    ],
    black,
  )
  p.poly(
    [
      [x - 6, y - 61],
      [x - 6, y - 15],
      [x - 32, y - 15],
    ],
    pale,
  )
  p.poly(
    [
      [x - 6, y - 60],
      [x - 6, y - 16],
      [x - 12, y - 16],
    ],
    '#fbb769',
  )
  p.poly(
    [
      [x + 2, y - 55],
      [x + 3, y - 13],
      [x + 32, y - 13],
    ],
    black,
  )
  p.poly(
    [
      [x + 3, y - 53],
      [x + 4, y - 15],
      [x + 29, y - 15],
    ],
    '#ed6544',
  )
  p.poly(
    [
      [x + 5, y - 45],
      [x + 5, y - 15],
      [x + 18, y - 15],
    ],
    '#fc9358',
  )
  p.line(x - 33, y - 12, x - 1, y - 66, black)
  p.line(x + 32, y - 11, x, y - 63, black)
  p.poly(
    [
      [x - 2, y - 68],
      [x - 2, y - 59],
      [x + 16, y - 65],
    ],
    rose,
  )
  pane(p, x + 6, y - 9, 8, 4)
  lantern(p, x - 27, y - 12, 1)
}

function sailboat(p: Pixel, l: Land): Live {
  const { x, y, w } = l
  const boat = new Pixel(84, 76)
  sail(boat, 41, 72)
  const left = round(w * 0.13)
  for (let i = 0; i < 4; i++) p.rect(left + i * 11, y - 1, 4, 24, black)
  p.rect(left - 9, y + 4, 53, 4, black)
  p.rect(left + 24, y - 19, 2, 25, black)
  lantern(p, left + 25, y - 20)
  return (out, t) => {
    const a = x + round(17 * sin(t * 0.254)),
      b = y + round(1.4 * sin(t * 1.52))
    out.paste(boat, a - 41, b - 72)
    for (let i = 0; i < 22; i++) {
      out.ctx.globalAlpha = 0.57 - i / 40
      out.ctx.drawImage(
        boat.canvas,
        0,
        71 - i * 2,
        84,
        1,
        a - 41 + round(sin(t * 2 + i) * 4),
        b + 1 + i,
        84,
        1,
      )
    }
    out.ctx.globalAlpha = 1
    for (let i = 0; i < 13; i++)
      out.rect(a - 38 + mod(7 * i + t * 7, 84), b + (i % 4), 5, 1, i % 2 ? '#ffdeb8' : '#e59575')
  }
}

function paperPlane() {
  const p = new Pixel(19, 13)
  p.poly(
    [
      [0, 3],
      [17, 0],
      [13, 12],
      [8, 8],
      [5, 11],
      [5, 6],
    ],
    '#d7cbfa',
  )
  p.poly(
    [
      [0, 3],
      [17, 0],
      [5, 6],
    ],
    '#fff5d9',
  )
  p.poly(
    [
      [5, 6],
      [17, 0],
      [7, 8],
      [5, 11],
    ],
    '#988ad1',
  )
  p.poly(
    [
      [6, 7],
      [17, 0],
      [13, 12],
    ],
    '#fff4db',
  )
  p.rect(10, 6, 3, 1, '#ff865d')
  p.dot(11, 7, '#ff865d')
  return p
}

export function water(p: Pixel, l: Land): Live {
  if (l.place === 'falls') return falls(p, l)
  if (l.place === 'sailboat') return sailboat(p, l)
  const { x, y, w, h, compact, night } = l
  const b = y - (compact ? 59 : 89)
  bank(p, l, x, y, 43, 64)
  for (let i = 0; i < y - b; i++) {
    const d = round(7 + (i / (y - b)) * 7)
    const stripe = Math.floor((i / (y - b)) * 5) % 2
    p.rect(x - d - 2, b + i, d * 2 + 5, 1, black)
    p.rect(x - d, b + i, d * 2, 1, stripe ? wine : '#8c86b9')
    p.rect(x - d, b + i, d * 1.26, 1, stripe ? rose : pale)
    p.rect(x - d, b + i, 2, 1, stripe ? '#fc9457' : '#fff8cf')
  }
  for (let j = 0; j < 3; j++) pane(p, x - 5, b + 7 + round(j * (y - b) * 0.32), 4, 7)
  p.rect(x - 13, b - 4, 27, 6, black)
  p.rect(x - 15, b - 4, 31, 1, gold)
  p.rect(x - 10, b - 20, 21, 16, black)
  p.rect(x - 8, b - 18, 17, 12, gold)
  p.rect(x - 4, b - 18, 9, 12, '#fffcca')
  p.rect(x - 8, b - 18, 2, 12, rose)
  p.rect(x + 6, b - 18, 2, 12, rose)
  p.poly(
    [
      [x - 14, b - 19],
      [x, b - 32],
      [x + 14, b - 19],
    ],
    black,
  )
  p.poly(
    [
      [x - 11, b - 20],
      [x, b - 30],
      [x + 9, b - 20],
    ],
    rose,
  )
  p.rect(x, b - 39, 1, 10, black)
  p.rect(x - 2, b - 37, 5, 1, gold)
  cottage(p, x + 23, y, 28, 15, 10, 'brick')
  p.rect(x - 33, y - 17, 2, 18, black)
  festoon(p, [x - 33, y - 17], [x - 12, y - 14])
  const plane = paperPlane()
  const glow = night ? '#c9ffff' : '#ffe398'
  const beam = p.ctx.createLinearGradient(x, b - 12, x - w * 0.52, b - 12)
  beam.addColorStop(0, glow + 'e2')
  beam.addColorStop(0.5, glow + '4d')
  beam.addColorStop(1, glow + '00')
  return (out, t) => {
    const a = round(x - w * 0.54)
    const v = round(b - 12 - 30 + sin(t * 0.73) * 26)
    const k = round(w * 0.085)
    out.ctx.globalAlpha = 0.54 + 0.24 * cos(t * 0.73)
    out.poly(
      [
        [x - 3, b - 15],
        [a, v - k],
        [a, v + k],
        [x - 3, b - 10],
      ],
      beam,
    )
    out.ctx.globalAlpha = 1
    out.glow(x, b - 12, 24, glow, 0.74)
    for (let j = 0; j < 23; j++) {
      const u = mod(t + 3, 17) / 12 - j * 0.006
      const dx = u * (w + 75) - 29,
        dy = h * (compact ? 0.163 : 0.19) + sin(u * 9.6) * 7 + cos(u * 13) * 6
      out.ctx.globalAlpha = 1 - j / 23
      if (!j) out.paste(plane, dx, dy)
      else if (j % 2 === 0) out.rect(dx - 1, dy + 4, 2, 1, gold)
    }
    out.ctx.globalAlpha = 1
  }
}
