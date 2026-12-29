import { paintStamp } from '../content/stamps'
import { Pixel, random, sin, sparkle } from './pixel'
import { profile } from '../content/profile'
import { cardValley } from './valley'
import type { Weather } from './weather'

export const cardWidth = 1100
export const cardHeight = 860
const font = '"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif'
const ink = '#493148'
const postalDate = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: profile.timeZone,
})

// Small, deterministic paper grain. Reuse it across keystrokes and turns
// instead of repainting thousands of points under the text on every update.
const fibres = new Map<number, HTMLCanvasElement>()
function grain(scale: number) {
  const bank = fibres.get(scale)
  if (bank) return bank
  const tile = document.createElement('canvas')
  tile.width = 220 * scale
  tile.height = 172 * scale
  const c = tile.getContext('2d')!
  c.scale(scale, scale)
  const rng = random(312)
  c.fillStyle = '#c27a451b'
  for (let i = 0; i < 200; i++) c.fillRect(rng() * 220, rng() * 172, 1 + rng() * 2, 1)
  fibres.set(scale, tile)
  return tile
}

export function preparePaper() {
  // Resolve local typefaces separately from the first letter layout.
  const probe = grain(1).getContext('2d')!
  for (const face of ['600 48px ', '500 43px ']) {
    probe.font = face + font
    probe.measureText('像素河谷')
  }
  return true
}

function stationery(canvas: HTMLCanvasElement, back: boolean, printScale: number) {
  const w = cardWidth * printScale,
    h = cardHeight * printScale
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  const c = canvas.getContext('2d')!
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.fillStyle = back ? '#fff2d1' : '#fff7e3'
  c.fillRect(0, 0, w, h)
  c.fillStyle = c.createPattern(grain(printScale), 'repeat')!
  c.fillRect(0, 0, w, h)
  c.scale(printScale, printScale)
  c.textAlign = 'start'
  c.textBaseline = 'alphabetic'
  return c
}

function bits(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  pattern: string[],
  palette: Record<string, string>,
) {
  pattern.forEach((row, j) =>
    [...row].forEach((k, i) => {
      if (!palette[k]) return
      c.fillStyle = palette[k]
      c.fillRect(x + i * scale, y + j * scale, scale, scale)
    }),
  )
}

function stamp(c: CanvasRenderingContext2D, night: boolean, art: string) {
  const sky = night ? '#4565b3' : '#f08a60'
  c.save()
  c.translate(909, 182)
  c.rotate(0.072)
  c.fillStyle = '#d6a27466'
  c.fillRect(-92, -104, 201, 224)
  c.fillStyle = '#fffcf2'
  c.fillRect(-100, -110, 201, 224)
  for (let i = -90; i <= 90; i += 20)
    for (const sign of [-1, 1]) {
      c.fillRect(i - 6, sign * 110 - 6, 13, 12)
      c.fillRect(sign * 100 - 6, i - 6, 12, 13)
    }
  c.fillStyle = sky
  c.fillRect(-86, -97, 174, 199)
  c.fillStyle = night ? '#7cbcfb' : '#ffcf86'
  c.fillRect(-86, 23, 174, 79)
  if (art) paintStamp(c, art, -79, -78, 10)
  else
    bits(
      c,
      -68,
      -46,
      8,
      [
        '  ii         ii  ',
        '  ioi       ioi  ',
        '  ipoiiiiiiiopi  ',
        '  ipooowwwooopi  ',
        ' iooooowwwwooooi ',
        ' iwwwowwwwwwowwi ',
        'iwwwiwwwwwwwiwwwi',
        'iwwwiwwwwwwwiwwwi',
        'iwppwwwwiwwwwppwi',
        ' iwwwwwiwiwwwwwi ',
        '  iwwwwwwwwwwwi  ',
        '   iiwwwwwwwii   ',
        '     iiiiiii     ',
      ],
      { i: '#382844', o: '#ffa557', w: '#fff7da', p: '#f07861' },
    )
  if (!art) bits(c, -15, -85, 5, [' x   x ', 'xxx xxx', ' x   x '], { x: '#fff7bd' })
  c.restore()

  c.save()
  c.translate(762, 239)
  c.rotate(-0.18)
  c.strokeStyle = '#654456ab'
  c.lineWidth = 5
  for (const r of [95, 82]) {
    c.beginPath()
    c.arc(0, 0, r, 0, 2 * Math.PI)
    c.stroke()
  }
  c.fillStyle = '#663654bc'
  c.textAlign = 'center'
  c.font = 'bold 36px "Space Grotesk",sans-serif'
  c.fillText('RIVER', 0, 12)
  for (const d of [-1, 1]) {
    c.beginPath()
    c.moveTo(-61, 27 * d)
    c.lineTo(61, 27 * d)
    c.stroke()
    bits(c, -15, 49 * d - 10, 4, ['   x   ', '  xxx  ', 'xxxxxxx', '  xxx  ', '   x   '], { x: '#654456af' })
  }
  for (let j = 0; j < 3; j++) {
    c.beginPath()
    for (let i = 0; i < 194; i++) {
      c.lineTo(95 + i, (j - 1) * 22 + sin(0.056 * i) * 8)
    }
    c.stroke()
  }
  c.restore()
}
function greeting(c: CanvasRenderingContext2D, words: string, x: number, y: number, w: number, size: number) {
  c.fillStyle = ink
  c.font = '600 ' + size + 'px ' + font
  const width = c.measureText(words).width
  if (width > w) c.font = '600 ' + Math.floor((size * w) / width) + 'px ' + font
  c.fillText(words, x, y, w)
}

export function front(canvas: HTMLCanvasElement, caption: string, night: boolean, scale = 1) {
  const c = stationery(canvas, false, scale)
  c.clearRect(43, 40, 1014, 676)
  c.textBaseline = 'middle'
  greeting(c, caption, 56, 788, 877, 48)
  const star = night ? '#608acc' : '#e26554'
  bits(
    c,
    957,
    753,
    8,
    [
      '  xxx  xxx  ',
      ' xxxxxxxxxx ',
      'xxxxxxxxxxxx',
      'xxwwxxxxxxxx',
      'xxwxxxxxxxxx',
      ' xxxxxxxxxx ',
      '  xxxxxxxx  ',
      '   xxxxxx   ',
      '    xxxx    ',
      '     xx     ',
    ],
    { x: star, w: '#fff3e6' },
  )
}

function drawNote(
  canvas: HTMLCanvasElement,
  recipient: string,
  body: string,
  night: boolean,
  scale: number,
  date: string,
) {
  const c = stationery(canvas, true, scale)
  const colors = ['#ed785d', '#5878ab']
  for (let i = 0; i < 22; i++) {
    c.fillStyle = colors[i % 2]
    for (const y of [0, cardHeight - 15]) {
      c.save()
      c.translate(i * 50 + 10, y)
      c.transform(1, 0, -0.6, 1, 0, 0)
      c.fillRect(0, 0, 34, 15)
      c.restore()
    }
  }
  c.fillStyle = '#b2846082'
  c.fillRect(591, 76, 2, 698)
  for (let i = 0; i < 6; i++) {
    c.fillRect(63, 212 + i * 99, 466, 2)
  }
  greeting(c, '给 ' + recipient, 63, 121, 450, 48)
  // Keep intentional line breaks, tightening the type only for longer notes.
  // If there are more breaks than lines on the card, flow the whole text.
  function wrap(value: string, size: number) {
    const rows: string[] = []
    c.font = '500 ' + size + 'px ' + font
    for (const paragraph of value.split(/\r?\n/)) {
      let line = ''
      for (const ch of paragraph) {
        const stop = '，。！？、；：”）》…,.!?'.includes(ch)
        if (line && !stop && c.measureText(line + ch).width > 460) {
          rows.push(line)
          line = ''
        }
        line += ch
      }
      rows.push(line)
    }
    return rows
  }
  let rows = wrap(body, 43)
  for (let size = 42; rows.length > 6 && size >= 34; size -= 2) rows = wrap(body, size)
  if (rows.length > 6) rows = wrap(body.replace(/[\r\n]+/g, ' '), 37)
  c.fillStyle = ink
  rows.forEach((row, j) => c.fillText(row, 63, 194 + j * 99, 461))
  const landscape = new Pixel(111, 56)
  const color = night ? '#304580' : '#935263'
  for (let x = 0; x < 111; x++) {
    const y = 37 + 8 * sin(x * 0.062) + 5 * sin(x * 0.36) * 0.24
    landscape.rect(x, y, 1, 58 - y, color + '2c')
    landscape.dot(x, y, color)
    if (x < 41 || x > 78) {
      const h = (x % 4) * 2 + (x % 9) * 0.7
      landscape.line(x, y, x, y - h, color)
      if (x % 6 === 0) landscape.line(x, y, x, y - h * 1.6, color)
    }
  }
  landscape.oval(64, 18, 10, 10, night ? '#6990bf' : '#f19960')
  sparkle(landscape, 34, 11, 4, color)
  sparkle(landscape, 18, 23, 2, color)
  sparkle(landscape, 87, 14, 3, color)
  c.imageSmoothingEnabled = false
  c.drawImage(landscape.canvas, 629, 394, 423, 214)
  c.font = '600 43px "Space Grotesk",monospace'
  c.textAlign = 'center'
  c.fillText(date, 840, 702, 394)
  return c
}

// The stamp is the only unknown when travelling from the studio. Keep one
// in-memory proof for the first reveal and always typeset full-size exports.
let proof:
  { recipient: string; body: string; night: boolean; date: string; paper: HTMLCanvasElement } | undefined
const postmark = () => postalDate.format(new Date()).replaceAll('-', '.')
export function prepareNote(recipient: string, body: string, night: boolean) {
  const paper = document.createElement('canvas')
  const date = postmark()
  drawNote(paper, recipient, body, night, 1, date)
  proof = { recipient, body, night, date, paper }
  return true
}

export function reverse(
  canvas: HTMLCanvasElement,
  recipient: string,
  body: string,
  night: boolean,
  scale = 1,
  art = '',
) {
  const date = postmark()
  const saved = proof
  proof = undefined
  if (
    scale === 1 &&
    saved?.date === date &&
    saved.night === night &&
    saved.recipient === recipient &&
    saved.body === body
  ) {
    canvas.width = cardWidth
    canvas.height = cardHeight
    const c = canvas.getContext('2d')!
    c.imageSmoothingEnabled = false
    c.drawImage(saved.paper, 0, 0)
    stamp(c, night, art)
  } else stamp(drawNote(canvas, recipient, body, night, scale, date), night, art)
}

export function printFront(paper: HTMLCanvasElement, night: boolean, weather: Weather, time: number) {
  const result = document.createElement('canvas')
  result.width = paper.width
  result.height = paper.height
  const c = result.getContext('2d')!
  c.imageSmoothingEnabled = false
  const image = document.createElement('canvas')
  const scene = cardValley(night).mount(image)
  // Printing even in the middle of a transition should yield a complete scene.
  scene.render(time, 0, 0, Number(weather === 'rain'), Number(weather === 'snow'))
  c.drawImage(image, 86, 80, 2028, 1352)
  c.drawImage(paper, 0, 0)
  return result
}
