import { Pixel, cos, floor, mod, random, round, sin, sparkle, type Point } from './pixel'

function windowView(p: Pixel, night: boolean) {
  const rng = random(4163)
  const frame = '#292051',
    warm = night ? '#5a64a7' : '#aa567e'
  p.rect(18, 4, 121, 82, frame)
  p.rect(21, 7, 115, 75, '#161638')
  p.rect(
    23,
    8,
    111,
    72,
    p.gradient(
      8,
      80,
      night
        ? [
            [0, '#121647'],
            [0.48, '#264bab'],
            [0.8, '#40aad7'],
            [1, '#69badd'],
          ]
        : [
            [0, '#3d3185'],
            [0.28, '#7357ce'],
            [0.62, '#f27aaa'],
            [1, '#ffc18a'],
          ],
    ),
  )
  p.glow(52, 40, 29, night ? '#75c6ff' : '#f695a0', 0.5)
  p.oval(52, 40, 10, 10, night ? '#d9f5ff' : '#ffea9c')
  for (let j = 0; j < 47; j++) {
    const x = rng() * 84 + 23,
      y = rng() ** 0.5 * 47 + 12
    if (y < 32) p.dot(x, y, '#fee4d5')
    else p.rect(x, y, rng() * 24 + 1, 1, rng() > 0.5 ? '#5e45ab54' : '#f8b4c25e')
  }
  for (let layer = 0; layer < 2; layer++) {
    for (let x = 23; x < 133;) {
      const w = round(rng() * 9 + 5)
      const y = round(61 + layer * 12 - rng() * 20)
      const base = layer ? '#27224e' : '#503880'
      p.rect(x, y, Math.min(w, 134 - x), 80 - y, base)
      if (x < 129 && rng() > 0.41) p.rect(x + 2, y - 3, 3, 4, base)
      if (x < 126 && rng() > 0.55) p.rect(x + 4, y - 8, 1, 9, base)
      for (let v = y + 2; v < 80; v += 3) {
        for (let u = x + 1; u < x + w - 1 && u < 133; u += 3) {
          if (rng() < 0.6) continue
          p.rect(u, v, 2, 1, rng() > 0.36 ? '#ffbf76' : '#d781a0')
        }
      }
      x += w
    }
  }
  for (const x of [33, 76, 124]) {
    p.rect(x, 8, 3, 74, frame)
    p.rect(x + 3, 8, 1, 73, warm)
  }
  p.rect(21, 27, 114, 2, frame)
  p.rect(21, 29, 114, 1, warm)
  p.rect(16, 80, 125, 4, frame)
  p.rect(16, 80, 125, 1, warm)
  p.line(25, 7, 25, 17, '#eed196')
  p.oval(25, 17, 1, 2, '#ffe998')
  for (let x = 17; x < 140; x += 13) {
    const y = round(9 + sin(((x - 17) / 122) * Math.PI) * 9)
    p.line(x, y, x + 13, 9 + sin(((x - 4) / 122) * Math.PI) * 9, '#231838')
    p.rect(x - 1, y, 3, 3, '#ffbc71')
    p.glow(x, y, 6, '#ff992b', 0.55)
    p.dot(x, y, '#fffbd7')
  }
}

function ivy(p: Pixel, x: number, y: number, length: number) {
  const rng = random(x + y)
  let xx = x
  for (let j = 0; j < length; j++) {
    xx += rng() - 0.5
    p.dot(xx, y + j, '#286165')
    if (j % 3 === 0) {
      const dx = sin(j * 0.88) > 0 ? -1 : 1
      p.rect(xx + dx, y + j, dx * (2 + rng() * 3), 2, '#287074')
      p.rect(xx + dx * 2, y + j + 1, dx * 2, 2, '#1f535d')
      p.rect(xx + dx * 1.4, y + j, dx * 2, 1, '#4aaa8e')
    }
  }
}

function furniture(p: Pixel) {
  const rng = random(263)
  const wood = '#723963',
    rim = '#df7860',
    ink = '#130d2b'
  p.rect(136, 40, 46, 5, ink)
  p.rect(135, 39, 48, 3, wood)
  p.rect(135, 39, 48, 1, rim)
  p.rect(143, 44, 3, 7, wood)
  p.rect(173, 44, 3, 7, wood)
  const books = ['#4768bc', '#cb6157', '#e9b75e', '#844484', '#467b92']
  for (let i = 0; i < 5; i++) {
    const x = 147 + i * 4,
      h = round(12 + rng() * 8)
    p.rect(x, 39 - h, 4, h, ink)
    p.rect(x, 39 - h, 3, h, books[i])
    p.rect(x, 41 - h, 3, 1, '#ffbb7a')
    p.rect(x, 35, 3, 1, '#ffcea3')
  }
  for (const [x, y] of [
    [172, 31],
    [25, 75],
  ]) {
    for (let j = 0; j < 9; j++) {
      const u = (rng() - 0.5) * 22
      const v = y - 6 - rng() * 10
      const color = j % 2 ? '#20525e' : '#328273'
      p.line(x, y, x + u, v, color, 2)
      p.oval(x + u, v, 3, 3, color)
      p.rect(x + u - 1, v - 2, 2, 2, j % 2 ? '#367f7c' : '#6bc898')
    }
    p.rect(x - 6, y, 13, 3, rim)
    p.rect(x - 5, y + 3, 11, 6, wood)
    p.rect(x - 5, y + 3, 3, 5, '#c45a58')
  }
  ivy(p, 178, 27, 34)
  ivy(p, 175, 29, 21)
  ivy(p, 17, 70, 22)

  // Desk, books, keyboard and mouse.
  p.poly(
    [
      [13, 88],
      [181, 88],
      [191, 110],
      [3, 110],
    ],
    wood,
  )
  p.rect(3, 110, 188, 6, '#432051')
  p.rect(3, 109, 188, 2, rim)
  p.rect(10, 115, 18, 10, '#231744')
  p.rect(15, 116, 13, 3, '#180f36')
  p.rect(163, 115, 19, 10, '#231744')
  p.rect(163, 116, 16, 3, '#180f36')
  for (let i = 0; i < 45; i++)
    p.rect(rng() * 153 + 14, 89 + rng() * 18, rng() * 16, 1, rng() > 0.52 ? '#a95166' : '#5b2b5a')
  for (let i = 0; i < 3; i++) {
    const x = i === 1 ? 21 : 19,
      y = 93 - i * 5
    p.rect(x, y, 31, 5, books[(i + 1) % 3])
    p.rect(x + 1, y + 1, 27, 3, '#eaa48a')
    p.rect(x + 6, y + 2, 22, 1, '#ae6378')
  }
  p.rect(64, 96, 50, 3, '#2b1c49')
  p.rect(68, 94, 42, 3, '#291c52')
  p.rect(83, 86, 12, 10, '#20173e')
  p.rect(83, 86, 2, 10, '#92638e')
  p.rect(58, 102, 59, 6, ink)
  p.rect(59, 100, 57, 6, '#50417a')
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 13; i++) {
      p.rect(61 + i * 4 + (j % 2), 101 + j * 2, 3, 1, i === 0 || i === 12 ? '#ffc582' : '#bca2ce')
    }
  p.rect(122, 103, 9, 4, ink)
  p.rect(123, 100, 7, 5, '#aa81a2')
  p.rect(124, 100, 2, 2, '#f4bba1')

  // Monitor bezel.
  p.rect(48, 39, 82, 51, ink)
  p.rect(46, 41, 86, 47, ink)
  p.rect(48, 40, 82, 47, '#443571')
  p.rect(48, 40, 82, 1, '#c9809e')
  p.rect(47, 42, 1, 44, '#ce6b8a')
  p.rect(50, 43, 78, 40, ink)
  p.rect(119, 85, 5, 1, '#6bf7dc')
  p.rect(87, 84, 4, 2, '#ba809a')

  // A coffee cup and a sleeping cat.
  p.oval(37, 105, 9, 2, '#3b2242')
  p.oval(43, 99, 4, 4, '#ffb15e')
  p.oval(43, 99, 2, 2, '#653452')
  p.rect(30, 94, 12, 11, '#e57347')
  p.rect(31, 94, 7, 11, '#ffb260')
  p.rect(30, 94, 12, 2, '#ffe8b6')
  p.rect(31, 94, 10, 1, '#7e485b')

  p.oval(157, 100, 22, 3, '#341b3a')
  p.oval(160, 92, 16, 8, '#a65752')
  p.oval(160, 91, 15, 7, '#f79954')
  p.oval(160, 92, 11, 6, '#ffda9f')
  p.rect(160, 85, 3, 5, '#db6842')
  p.rect(164, 86, 3, 4, '#db6842')
  p.oval(149, 99, 8, 2, '#fce4ac')
  p.poly(
    [
      [138, 90],
      [139, 82],
      [145, 87],
      [151, 86],
      [156, 82],
      [156, 95],
      [138, 95],
    ],
    '#f99545',
  )
  p.oval(147, 92, 10, 6, '#ffe4be')
  p.oval(142, 89, 4, 3, '#f89946')
  p.oval(152, 89, 4, 3, '#f89946')
  p.stroke(
    [
      [141, 92],
      [142, 93],
      [144, 93],
      [145, 92],
    ],
    ink,
  )
  p.stroke(
    [
      [149, 92],
      [150, 93],
      [152, 93],
      [153, 92],
    ],
    ink,
  )
  p.dot(147, 94, '#9a4847')
  p.rect(159, 97, 16, 4, '#f98541')
  p.rect(157, 97, 6, 4, '#fff1c5')
  p.rect(169, 97, 2, 4, '#ce554a')
}

function screen(p: Pixel, topic: number, t: number) {
  const light = ['#65f1e5', '#ffd770', '#f99796'][topic]
  p.rect(51, 44, 76, 38, topic === 1 ? '#22204f' : '#12224b')
  if (topic === 0) {
    for (let x = 54; x < 127; x += 6) p.rect(x, 44, 1, 38, '#213a61')
    for (let y = 46; y < 82; y += 6) p.rect(51, y, 76, 1, '#213a61')
    const path: Point[] = Array.from({ length: 123 }, (_, i) => [
      58 + i * 0.5,
      63 + sin(i * 0.093 + t * 0.8) * cos(i * 0.025 + t * 0.51) * 14,
    ])
    p.stroke(path, light)
    const [x, y] = path[round(mod(t * 32 + 24, 122))]
    p.rect(x - 2, y - 2, 5, 5, '#ff927c')
    p.rect(x - 1, y - 1, 3, 3, '#fff5cb')
    p.glow(x, y, 9, light, 0.64)
  } else if (topic === 1) {
    p.oval(89, 63, 16, 16, '#7372ab')
    p.oval(89, 63, 14, 14, '#161742')
    for (let k = 0; k < 27; k++) {
      const a = k * 0.225
      p.rect(89 + sin(a) * 12, 63 - cos(a) * 12, 2, 2, k < 20 + sin(t * 2) * 5 ? light : '#373657')
    }
    p.line(89, 63, 89 + sin(t) * 8, 63 - cos(t) * 8, '#ffa158')
    p.oval(89, 63, 2, 2, '#e29858')
    for (const x of [57, 113])
      for (let j = 0; j < 4; j++) {
        p.rect(x, 54 + j * 5, 8, 2, '#636090')
        p.rect(x, 54 + j * 5, 4 + sin(t * 2 + j) * 4, 2, light)
      }
  } else {
    p.rect(
      51,
      44,
      76,
      38,
      p.gradient(44, 82, [
        [0, '#362a7a'],
        [0.54, '#ec729b'],
        [1, '#ffc364'],
      ]),
    )
    p.oval(94, 62, 8, 8, '#fff3bb')
    p.poly(
      [
        [51, 59],
        [70, 65],
        [77, 61],
        [88, 70],
        [99, 70],
        [117, 59],
        [127, 62],
        [127, 74],
        [51, 74],
      ],
      '#463170',
    )
    p.rect(51, 74, 76, 8, '#a84e97')
    for (let i = 0; i < 8; i++)
      p.rect(89 + sin(t * 2 + i * 4) * 3, 74 + i, 6 + cos(t + i * 2) * 4, 1, '#ffd475')
  }
  p.glow(89, 65, 54, light, 0.14, 0.78)
}

const rooms = new Map<boolean, Pixel>()
export function prepareStudio(night: boolean) {
  let room = rooms.get(night)
  if (!room) {
    room = new Pixel(196, 128)
    windowView(room, night)
    furniture(room)
    rooms.set(night, room)
  }
  const p = room
  return (target: Pixel, t: number, topic: number) => {
    target.ctx.clearRect(0, 0, 196, 128)
    target.paste(p)
    screen(target, topic, t)
    for (let i = 0; i < 3; i++) {
      const phase = mod(i * 4.65 + t * 5, 14)
      target.ctx.globalAlpha = 1 - phase / 14
      const x = 35 + sin(phase * 0.48) * 2
      target.rect(x, 91 - phase, 2, 2, '#ffe8d9')
      target.rect(x - 1, 92 - phase, 1, 2, '#ffe8d9')
    }
    target.ctx.globalAlpha = 1
    for (const [x, y] of [
      [60, 20],
      [102, 32],
      [11, 53],
      [158, 65],
      [182, 15],
    ])
      sparkle(target, x, y, 1 + sin(x + t * 2), '#ffdd80')
    if (floor(t * 2) % 8 < 6) {
      const z = mod(t * 2, 4)
      const x = 147 + round(z * 2),
        y = 78 - round(z * 3)
      target.stroke(
        [
          [x, y],
          [x + 3, y],
          [x, y + 3],
          [x + 3, y + 3],
        ],
        '#fbdda6',
      )
    }
  }
}
