import { Pixel, cos, sin, mod, random, round, sparkle, type Point } from './pixel'

export type Cover = 'pmac' | 'esp32' | 'journal'
const colors = {
  pmac: ['#212455', '#3556a0', '#68d3ff', '#9be9ff'],
  esp32: ['#122c52', '#1b797f', '#82f8ca', '#9dffde'],
  journal: ['#491e5f', '#9f487d', '#f89a79', '#ffd670'],
}

function coverBackdrop(key: Cover) {
  const p = new Pixel(168, 96)
  const [base, mid, light, glow] = colors[key]
  const rng = random(62)
  p.rect(
    0,
    0,
    168,
    96,
    p.gradient(0, 96, [
      [0, base],
      [0.7, mid],
      [1, base],
    ]),
  )
  p.glow(85, 47, 62, light, 0.42)
  if (key === 'pmac') {
    for (let k = -112; k < 288; k += 20) {
      p.line(k, 96, 84 + (k - 84) * 0.36, 46, light + '4b')
    }
    for (const y of [48, 51, 55, 60, 67, 76, 87]) p.rect(0, y, 168, 1, light + '45')
  } else if (key === 'esp32') {
    for (const x of [0, 168]) {
      const side = x ? -1 : 1
      for (let i = 0; i < 13; i++) {
        const h = round(rng() * 24 - 12),
          y = i * 8
        const pt = round(8 + rng() * 36)
        p.stroke(
          [
            [x, y],
            [x + side * pt, y],
            [x + side * (pt + 13), y + h],
            [x + side * 67, y + h],
          ],
          light + '40',
        )
        p.rect(x + side * pt - 1, y - 1, 3, 3, light + '77')
      }
    }
  } else {
    for (let i = 0; i < 55; i++) {
      const x = rng() * 166,
        y = rng() * 94
      p.rect(x, y, rng() * 18 + 1, 1, light + '33')
    }
    for (const [x, y] of [
      [12, 57],
      [27, 19],
      [147, 27],
      [123, 65],
      [51, 9],
    ]) {
      p.oval(x, y, 7, 4, mid)
      p.oval(x - 6, y + 2, 5, 2, mid)
      p.rect(x - 15, y + 4, 32, 1, glow + '61')
    }
  }
  for (let i = 0; i < 96; i++) p.dot(rng() * 168, rng() * 82, glow + '94')
  return p
}

const ink = '#141432'
function robot(p: Pixel, t: number) {
  const blue = '#3a5992',
    white = '#fff7cf',
    shade = '#82add2',
    light = '#ffb553'
  const x = 104 + cos(t * 1.32) * 17,
    y = 63 + sin(t * 2.64) * 6
  p.oval(79, 79, 49, 5, '#191d4d99')
  const track: Point[] = Array.from({ length: 96 }, (_, i) => [
    104 + cos(i * 0.067) * 17,
    75 + sin(i * 0.134) * 6,
  ])
  p.stroke(track, '#4cfaff')
  p.oval(62, 77, 21, 5, ink)
  p.rect(41, 72, 43, 5, ink)
  p.oval(62, 72, 21, 5, '#f59933')
  p.rect(42, 72, 41, 4, '#e47d26')
  p.oval(62, 71, 20, 4, white)
  p.rect(48, 63, 28, 9, ink)
  p.rect(50, 64, 24, 8, blue)
  p.rect(52, 65, 12, 7, shade)

  function link(a: Point, b: Point, r: number) {
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
    const dx = -sin(angle),
      dy = cos(angle)
    const shape = (top: number, bot: number, fill: string) => {
      p.poly(
        [
          [a[0] + top * dx, a[1] + top * dy],
          [a[0] + bot * dx, a[1] + bot * dy],
          [b[0] + bot * dx, b[1] + bot * dy],
          [b[0] + top * dx, b[1] + top * dy],
        ],
        fill,
      )
    }
    shape(-r - 1, r + 1, ink)
    shape(-r + 1, r - 1, white)
    shape(-2, r - 1, shade)
    shape(r - 3, r - 1, blue)
  }
  function joint([u, v]: Point, size: number) {
    p.oval(u, v, size, size, ink)
    p.oval(u, v, size - 2, size - 2, '#ffbc4e')
    p.oval(u + 1, v + 1, size - 4, size - 4, '#d7613e')
    p.oval(u - 1, v - 1, size - 5, size - 5, ink)
    p.dot(u - 2, v - 2, white)
  }
  const a: Point = [61, 57],
    b: Point = [65 + sin(t * 1.32) * 7, 25 + cos(t * 1.32) * 2],
    c: Point = [x, y - 20]
  p.line(x, y, x, 76 + sin(t * 2.64) * 6, '#8bfaff')
  p.glow(x, y + 9, 10, '#74fff3', 0.88)
  p.rect(x - 2, y - 10, 5, 10, ink)
  p.rect(x - 4, y - 15, 9, 10, light)
  p.rect(x - 2, y - 14, 5, 8, white)
  link(a, b, 9)
  link(b, c, 7)
  joint(a, 12)
  joint(b, 10)
  joint(c, 8)
  sparkle(p, x, y + 12, 2 + sin(t * 6), '#fffdda')
}

function circuit(p: Pixel, t: number) {
  const glow = '#65ffd2'
  p.oval(85, 84, 38, 6, '#0b173e80')
  p.oval(84, 49, 39, 38, ink)
  p.oval(84, 47, 38, 37, '#83c3bb')
  p.oval(84, 47, 35, 35, '#283c64')
  p.oval(84, 47, 32, 32, ink)
  p.oval(84, 47, 30, 30, '#122a47')
  for (let i = 0; i < 48; i++) {
    const a = i * 0.1309
    p.rect(83 + sin(a) * 27, 46 - cos(a) * 27, 2, 2, mod(i - t * 7, 48) < 32 ? glow : '#335770')
  }
  p.rect(120, 40, 5, 13, ink)
  p.rect(121, 41, 3, 10, '#8088ae')
  p.rect(122, 44, 2, 6, '#dfddc1')
  p.rect(43, 42, 5, 11, ink)
  p.rect(43, 44, 3, 7, '#f39651')
  for (let i = 0; i < 4; i++) {
    const a = i * 1.571 + 0.785
    const x = 84 + cos(a) * 34,
      y = 47 + sin(a) * 34
    p.oval(x, y, 2, 2, '#9cd9c6')
    p.line(x - 1, y + 1, x + 1, y - 1, ink)
  }
  p.glow(84, 47, 22, '#2cfedf', 0.18)
  const start = 63,
    end = 105
  for (let i = start; i < end; i++) {
    const v = (i - 84) / 21
    const top = 47 - round(Math.sqrt(1 - v * v) * 21)
    p.rect(
      i,
      top,
      1,
      2 * (47 - top),
      p.gradient(26, 70, [
        [0, '#365092'],
        [0.62, '#ffb05d'],
        [1, '#457585'],
      ]),
    )
  }
  p.oval(89, 42, 6, 6, '#fff6b0')
  p.poly(
    [
      [64, 48],
      [74, 41],
      [81, 50],
      [86, 47],
      [92, 52],
      [98, 44],
      [104, 46],
      [103, 54],
      [67, 54],
    ],
    '#44366e',
  )
  p.poly(
    [
      [64, 48],
      [78, 54],
      [91, 54],
      [104, 48],
      [101, 58],
      [68, 58],
    ],
    '#202951',
  )
  p.rect(70, 57, 28, 1, '#ffaa67')
  for (let i = 0; i < 8; i++) p.rect(78 + sin(t * 2 + i * 1.23) * 3, 57 + i, 5, 1, '#87ecd5')
  p.line(84, 47, 84 + sin(t * 0.36) * 16, 47 - cos(t * 0.36) * 16, '#fffad6')
  p.line(84, 47, 84 - 10, 43, '#fbf8d5', 2)
  p.oval(84, 47, 2, 2, ink)
  p.dot(84, 47, '#fffad6')
}

function book(p: Pixel, t: number) {
  const bob = round(sin(t * 1.72) * 2)
  p.oval(83, 83, 45, 4, '#34174880')
  p.ctx.save()
  p.ctx.translate(0, bob)
  for (const dir of [-1, 1]) {
    const flip = (points: Point[]) => points.map(([x, y]): Point => [84 + x * dir, y])
    p.poly(
      flip([
        [0, 27],
        [17, 21],
        [46, 24],
        [50, 73],
        [21, 70],
        [0, 79],
      ]),
      ink,
    )
    p.poly(
      flip([
        [0, 29],
        [15, 23],
        [44, 26],
        [48, 70],
        [21, 68],
        [0, 76],
      ]),
      '#dc5b50',
    )
    for (let j = 2; j >= 0; j--) {
      const edge = j * 2
      p.poly(
        flip([
          [0, 27 + edge],
          [15, 21 + edge],
          [26, 20 + edge],
          [39 + edge, 21 + edge],
          [41 + edge, 64 + edge],
          [21, 62 + edge],
          [0, 74 + edge],
        ]),
        j === 0 ? '#ffedae' : '#b85c4b',
      )
      p.poly(
        flip([
          [0, 26 + edge],
          [16, 20 + edge],
          [25, 19 + edge],
          [38 + edge, 20 + edge],
          [40 + edge, 62 + edge],
          [22, 60 + edge],
          [10, 62 + edge],
          [0, 68 + edge],
        ]),
        j === 0 ? '#ffecca' : '#f1ac77',
      )
    }
    p.poly(
      flip([
        [0, 26],
        [8, 23],
        [4, 44],
        [7, 65],
        [0, 69],
      ]),
      '#ffca90',
    )
    for (let i = 0; i < 6; i++) {
      const y = 31 + i * 5
      p.stroke(
        flip([
          [7, y + 2],
          [15, y],
          [24, y - 1],
          [i % 3 === 2 ? 26 : 33, y - 1],
        ]),
        i === 0 ? '#ae485b' : '#d48d67',
      )
    }
  }
  p.line(83, 28, 83, 67, '#b45e5e')
  p.poly(
    [
      [64, 55],
      [70, 54],
      [70, 76],
      [67, 72],
      [64, 77],
    ],
    '#d53557',
  )
  // A floating pencil following the lines of the page.
  const x = round(99 + sin(t * 2.3) * 7),
    y = round(44 + cos(t * 4.6) * 2)
  p.poly(
    [
      [x, y],
      [x + 2, y - 11],
      [x + 23, y - 35],
      [x + 33, y - 28],
      [x + 11, y - 4],
    ],
    ink,
  )
  p.poly(
    [
      [x + 2, y - 2],
      [x + 4, y - 11],
      [x + 10, y - 6],
    ],
    '#ffb96f',
  )
  p.poly(
    [
      [x + 3, y - 11],
      [x + 23, y - 33],
      [x + 31, y - 28],
      [x + 10, y - 5],
    ],
    '#ffac31',
  )
  p.line(x + 4, y - 12, x + 23, y - 32, '#ffed8c', 2)
  p.poly(
    [
      [x + 19, y - 28],
      [x + 24, y - 34],
      [x + 32, y - 28],
      [x + 27, y - 22],
    ],
    '#e35262',
  )
  p.line(x + 18, y - 28, x + 26, y - 22, ink, 2)
  p.ctx.restore()
}

const backdrops = new Map<Cover, Pixel>()
export function prepareCover(key: Cover) {
  const sky = backdrops.get(key) ?? coverBackdrop(key)
  backdrops.set(key, sky)
  const picture = { pmac: robot, esp32: circuit, journal: book }[key]
  return (p: Pixel, t: number) => {
    p.paste(sky)
    for (const [x, y] of [
      [34, 22],
      [128, 13],
      [147, 61],
      [43, 76],
      [19, 49],
    ]) {
      sparkle(p, x, y, 1.6 + sin(x + t * 2) * 1.12, colors[key][3])
    }
    picture(p, t)
  }
}
