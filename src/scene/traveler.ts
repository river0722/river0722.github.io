import { Pixel, cos, round, sin, type Point } from './pixel'
import { prepareAccessories } from './accessories'
import type { Layout } from './layout'

type Colors = Record<string, string>
function sprite(p: Pixel, rows: string[], colors: Colors, left: number, top: number) {
  rows.forEach((line, j) => {
    for (let i = 0; i < line.length; i++) {
      if (colors[line[i]]) p.dot(left + i, top + j, colors[line[i]])
    }
  })
}

const hair = [
  '           a    aa          ',
  '            aabbb  aa       ',
  '       a aaaammmabbbaa      ',
  '      aabbbmmmmbbbddbbb     ',
  '     aabbbmmmmmbbbbdddbbb   ',
  '    aabmmmbbbbbbdddddddbbb  ',
  '  aaabmmmbbbdddddddddddddbb ',
  ' a abbbbbbdddddddddddddddbbb',
  '  abbbbbdddddddddddddddddd d',
  ' abbbdbdddddddddddddddddddb ',
  ' abbdeddddddddddddddddddddd ',
  'ab ddeddddddddddddddddddddd ',
  'a  ddedddddddddddddddddddddd',
  '  addddddddddddddddddddddd d',
  '  afdddfssddddddddddddddddd ',
  '  afddfrrrsdddddddddddddd d ',
  '  affdfsrssdddddddddddddd   ',
  '  affsffssdadddddddddddddd  ',
  ' aafffsssdddddadddddddd dd  ',
  '  affffsssssddddddddddd     ',
  '   afffrsssssdssdddddddb    ',
  '   aasssssrsssrssdd d  d    ',
  '      aasssssssssdd         ',
  '        sssssssss           ',
]

const jacket = [
  '        aaaaaaaaaaaaaaa      ',
  '     aaaaeeeeefffbbbbaaa     ',
  '    aafffggggggggggbbeeaa    ',
  '   aewwffbbbbbbbbbgggggbaa   ',
  '  aeewggaaeeeaaaaabbbbbgaa   ',
  '  aewgaeeffffeeeeeefggaaabb  ',
  ' aefgaefffffgeeeeefeffggaaab ',
  ' aefaeffffgggghhhhffeffgggab ',
  ' aefaefggghhhhhhhhhffefgggab ',
  ' afgaegghhhhghhggghggefgggab ',
  ' afgaehhhhgggghhhhhhgefgggba ',
  ' afgbghhggghhhhhhhhhgefgggga ',
  ' afgbgghhhhhhhhhhhhhgefghhga ',
  ' afgbghhhhhhhhhhhhhhgefhhgga ',
  ' efgbghhhhhhhhhhhhhhgefhggaaa',
  'aefgbghhhhhhhhhhhhhhgffhhaabb',
  'aafgbghhhhhhhhhhhhhhhgfhaabb ',
  ' affgbggghhhggggggghhggaabb  ',
  ' aaffgggggggggggggggggaabb   ',
  '  aaffffggggggggghhggaabb    ',
  '   aaaaaffffffffffaaabb      ',
  '       aaaaaaaaaaaaaa        ',
]

const pack = [
  '      uuuuuuuu      ',
  '     uubbbbbbuu     ',
  '    uubbbbbbbaau    ',
  '  eeeeeeebbbbbbaau  ',
  ' eejjjjjuuuuuuuuuaa ',
  ' ejjuuummmmmmmmuuaa ',
  ' ejuummmmmmmmmmmbua ',
  ' ejubbbmmmmmmmmmbua ',
  ' ejubbbbbbbbbbbmbua ',
  ' ejubbbeeeeeebbbbua ',
  ' ejubbbeeegeebbbbua ',
  ' ejubbbeeeeeebbbbua ',
  ' ejubbbbbbbbbbbbbua ',
  ' ejuuuuuuuuuuuuuuua ',
  ' ejueeejjjjjjjjuuua ',
  ' ejuubbbbbbbbbbbuua ',
  ' ejumbbbbbbbbbbbuua ',
  ' ejumbbbbbbbbbbbuua ',
  '  uubbbuuuuuubbuua  ',
  '   uuuuuuuuuuuuaa   ',
]
const kitten = [
  '  a         a  ',
  ' afa       afa ',
  ' aofa     afsa ',
  ' afoaaaaaaassa ',
  ' afooooffoossa ',
  'affoooffssoossa',
  'affffffssssoosa',
  'afffffffssssssa',
  ' affffffsssssa ',
  '  arrrrrrrrra  ',
  '  arrrrggrrra  ',
  '  affffffffsa  ',
  '  afffffssssa  ',
  '  afffoooossa  ',
  ' afffoooooossa ',
  ' afffoooooossa ',
  ' afffffooosssa ',
  ' affffsssssssa ',
  '  asssssssssa  ',
  '   aaaaaaaaa   ',
]

function clothing(night: boolean) {
  return {
    hair: {
      a: night ? '#9cdafa' : '#ffc079',
      b: night ? '#35468b' : '#56305c',
      m: night ? '#26376b' : '#351e49',
      d: '#12102c',
      e: '#241937',
      f: night ? '#ffe3c7' : '#ffdb95',
      s: '#bf6861',
      r: '#85415a',
    },
    coat: {
      a: '#181132',
      b: '#381c44',
      e: night ? '#ffe4b0' : '#fff2ac',
      w: '#ffda7c',
      f: '#ffc357',
      g: '#ee823b',
      h: '#9e3940',
    },
    bag: {
      a: '#100f2d',
      u: '#231737',
      b: '#493053',
      m: '#71415a',
      j: '#a05650',
      e: night ? '#a6c6fb' : '#fa9856',
      g: '#ffdd83',
    },
    cat: {
      a: '#241733',
      f: night ? '#e4edff' : '#fff1c6',
      s: night ? '#96a2dd' : '#d8a18a',
      o: '#f08543',
      r: '#ab253f',
      g: '#ffb753',
    },
  }
}

function pants(p: Pixel, x: number, y: number, night: boolean) {
  const rim = night ? '#83b6ff' : '#ffb05b'
  const ink = '#0e0c26'
  const light = '#433061'
  const dark = '#20183c'
  function shape(points: Point[], color: string) {
    p.poly(
      points.map(([u, v]) => [x + u, y + v]),
      color,
    )
  }
  shape(
    [
      [-6, -15],
      [-16, -15],
      [-25, -9],
      [-26, 7],
      [-18, 8],
      [-15, -4],
      [3, -3],
    ],
    ink,
  )
  shape(
    [
      [-20, -13],
      [-24, -9],
      [-25, 2],
      [-22, 1],
      [-21, -8],
      [-16, -12],
    ],
    light,
  )
  p.stroke(
    [
      [x - 10, y - 15],
      [x - 18, y - 14],
      [x - 25, y - 9],
      [x - 26, y + 3],
    ],
    rim,
  )
  shape(
    [
      [-27, 4],
      [-21, 4],
      [-21, 11],
      [-32, 11],
      [-32, 8],
      [-28, 7],
    ],
    ink,
  )
  p.stroke(
    [
      [x - 32, y + 8],
      [x - 28, y + 7],
      [x - 27, y + 4],
    ],
    rim,
  )
  p.rect(x - 31, y + 10, 9, 1, '#ae6365')
  p.rect(x - 26, y + 2, 4, 2, '#985568')

  shape(
    [
      [7, -10],
      [-14, -12],
      [-21, -9],
      [-21, 11],
      [-13, 13],
      [-10, 1],
      [5, 1],
      [11, -4],
    ],
    ink,
  )
  shape(
    [
      [-8, -10],
      [-16, -11],
      [-20, -8],
      [-20, 10],
      [-15, 11],
      [-12, -1],
      [-4, -1],
    ],
    dark,
  )
  shape(
    [
      [-12, -11],
      [-17, -7],
      [-20, 6],
      [-20, -9],
    ],
    light,
  )
  p.stroke(
    [
      [x - 19, y - 6],
      [x - 17, y - 7],
      [x - 15, y - 7],
    ],
    '#916078',
  )
  p.line(x - 21, y - 8, x - 21, y + 7, '#d17561')
  p.line(x - 21, y + 7, x - 15, y + 8, '#be725d', 2)
  p.rect(x - 21, y + 9, 7, 4, ink)
  shape(
    [
      [-22, 10],
      [-16, 10],
      [-14, 13],
      [-15, 17],
      [-27, 16],
      [-27, 13],
    ],
    ink,
  )
  p.rect(x - 24, y + 13, 8, 1, light)
  p.stroke(
    [
      [x - 27, y + 13],
      [x - 23, y + 11],
      [x - 22, y + 10],
    ],
    rim,
  )
  p.line(x - 27, y + 15, x - 16, y + 16, '#bf7970')
}

function scarf(p: Pixel, x: number, y: number, t: number) {
  const length = 39
  for (let i = length; i >= 0; i--) {
    const u = i / length
    const dy = round(-4 * u + sin(t * 3.28 - u * 7.8) * u * 3.7 + cos(t * 2.1 - u * 12) * u * 1.34)
    const thick = round(4 + sin(t * 3.4 - u * 11) * 0.8 - u)
    const at = x + i
    if (i < length - 4) {
      const y2 = y + dy + round(u * (5 + sin(t * 1.3 + u * 5) * 1.8))
      p.rect(at, y2, 1, 3, '#9f1e3e')
      p.dot(at, y2, '#ee3b36')
    }
    const yy = y + dy
    p.rect(at, yy, 1, thick + 1, '#801634')
    p.rect(at, yy, 1, thick, '#ef352f')
    p.dot(at, yy, '#ff8351')
    if (i % 14 === 5 || i % 14 === 6) p.dot(at, yy + thick - 1, '#ff5e35')
  }
}

export function prepareTraveler(l: Layout) {
  const { night } = l
  const colors = clothing(night)
  const suit = prepareAccessories(night)
  const body = new Pixel(55, 33)
  pants(body, 34, 15, night)
  sprite(body, jacket, colors.coat, 21, 15 - 21)
  const upper = new Pixel(55, 60)
  sprite(upper, jacket, colors.coat, 13, 33)
  sprite(upper, pack, colors.bag, 23, 35)
  const head = new Pixel(36, 29)
  sprite(head, hair, colors.hair, 4, 2)
  const cat = new Pixel(15, 20)
  sprite(cat, kitten, colors.cat, 0, 0)

  return (p: Pixel, time: number, dx: number, dy: number, rain: number, snow: number) => {
    const x = l.seatX + round(dx)
    const y = l.seatY + round(dy)
    const breath = round(sin(time * 2.14) * 0.63)
    p.oval(x + 8, y + 1, 18, 2, '#130e36')
    suit.umbrella(p, x, y, time, rain)
    p.paste(body, x - 34, y - 15)
    p.paste(upper, x - 28, y - 54 + breath)
    p.paste(head, x - 21, y - 46 + breath)
    p.line(x - 3, y - 41 + breath, x + 2 + sin(time * 2.8) * 2, y - 45 + breath, colors.hair.d)
    p.line(x - 2, y - 41 + breath, x + 6, y - 43 + cos(time * 3.4) + breath, colors.hair.b)
    scarf(p, x + 4, y - 23 + breath, time)
    p.oval(x - 2, y - 21 + breath, 10, 3, '#941932')
    p.oval(x - 2, y - 22 + breath, 10, 2, '#f5412a')
    p.rect(x - 11, y - 23 + breath, 5, 2, '#ffaf51')
    p.rect(x - 6, y - 22 + breath, 8, 1, '#ff7137')

    // The cat follows the same breeze a moment later.
    const cx = x + 23
    const cy = y + 1
    p.paste(cat, cx - 7, cy - 20)
    suit.winter(p, x, y + breath, snow)
    let lastX = cx + 4,
      lastY = cy - 2
    for (let i = 1; i <= 15; i++) {
      const u = i / 15
      const tx = cx + 4 + i + cos(time * 2 - 0.6) * u * 2
      const ty = cy - 2 + sin(u * 3.5) * 2 - sin(time * 2.2 + u * 2) * u * 2.6 - u ** 3 * 5
      p.line(lastX, lastY, tx, ty, colors.cat.a, 3)
      p.line(lastX, lastY, tx, ty, i < 5 || i > 11 ? colors.cat.f : colors.cat.o, 2)
      lastX = tx
      lastY = ty
    }
  }
}
