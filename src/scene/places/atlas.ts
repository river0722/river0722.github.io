import { clamp, mix, round, type Pixel } from '../pixel'

// All distances are in native pixels. Each of these skies has a separate
// horizon light and water colour, even under the common night sky.
const skies = {
  rose: ['#211b55', '#69489e', '#e58391', '#ffce90', '#9e5383', '#3d285e', '#211e46'],
  honey: ['#191f55', '#524ca2', '#e67880', '#ffd58a', '#a64664', '#462651', '#271a43'],
  iris: ['#211949', '#5347a2', '#cb78ac', '#ffba9b', '#974678', '#472454', '#271f46'],
  jade: ['#14194c', '#354899', '#478fba', '#9ef1d9', '#446ba1', '#243962', '#17284b'],
  apricot: ['#31214e', '#95517d', '#f38a72', '#ffdd98', '#a64e63', '#552847', '#2e1d3f'],
  coral: ['#232157', '#5753a7', '#e1799d', '#ffc480', '#b4587e', '#443064', '#251e4b'],
  dawn: ['#22215c', '#4861ae', '#64b3cb', '#ffddb1', '#6375a4', '#293967', '#191f4e'],
  frost: ['#151c51', '#4c5aa7', '#84b1e8', '#ffd1c3', '#697cbd', '#3c4278', '#202652'],
  plum: ['#21164c', '#5c3186', '#d76090', '#ffbf99', '#8c457b', '#422254', '#241942'],
  harbor: ['#1b1e55', '#4445a2', '#9773bc', '#ffbc9d', '#71508e', '#353563', '#211f4b'],
} as const

// Landmark, lighting, seed, sun, main subject and skyline relief.
const places = {
  about: ['millhouse', 'honey', 707, 0.46, 0.704, 0.88],
  projects: ['railway', 'coral', 410, 0.66, 0.72, 1.12],
  blog: ['bookshop', 'iris', 131, 0.52, 0.725, 0.71],
  lab: ['observatory', 'jade', 933, 0.45, 0.74, 1.23],
  contact: ['lighthouse', 'harbor', 877, 0.22, 0.829, 0.78],
  resume: ['college', 'dawn', 679, 0.52, 0.69, 0.66],
  'projects/valley': ['falls', 'rose', 645, 0.535, 0.742, 1.26],
  'projects/pmac': ['foundry', 'honey', 531, 0.87, 0.71, 0.7],
  'projects/esp32': ['radio', 'jade', 109, 0.534, 0.735, 1.21],
  'projects/journal': ['windmill', 'apricot', 127, 0.552, 0.73, 0.58],
  'blog/pixel-river': ['sailboat', 'apricot', 632, 0.56, 0.716, 0.87],
  'blog/arc-to-lines': ['arch', 'dawn', 915, 0.61, 0.64, 1.01],
  'blog/esp32-first-frame': ['power', 'plum', 480, 0.53, 0.74, 0.95],
  'blog/glass-in-the-sky': ['garden', 'jade', 117, 0.52, 0.707, 0.72],
  'blog/falling-snow': ['cablecar', 'frost', 906, 0.59, 0.714, 1.48],
  postcard: ['post', 'coral', 969, 0.49, 0.687, 0.71],
  'lab/stamp': ['easel', 'plum', 316, 0.435, 0.664, 0.55],
  map: ['balloon', 'dawn', 741, 0.497, 0.716, 0.74],
  '404': ['sign', 'iris', 512, 0.43, 0.67, 1.12],
} as const

export type Place = (typeof places)[keyof typeof places][0]
export interface Land {
  place: Place
  night: boolean
  seed: number
  w: number
  h: number
  horizon: number
  sun: number
  x: number
  y: number
  relief: number
  compact: boolean
  sky: string[]
  fire: string
  light: string
  ink: string
}
export type Live = (p: Pixel, seconds: number) => void

export function locationFor(id: string, night: boolean, width: number, height: number): Land {
  const fallback = id.startsWith('blog/')
    ? places['blog/pixel-river']
    : id.startsWith('projects/')
      ? places['projects/valley']
      : places[404]
  const [place, tone, seed, solar, subject, relief] = places[id as keyof typeof places] ?? fallback
  const contact = place === 'lighthouse'
  const ratio = width / Math.max(1, height)
  const h = contact ? (ratio < 0.8 ? 330 : 246) : 164 + clamp(round(184 - height * 0.45), 0, 22)
  const w = clamp(4 * round((ratio * h) / 4), 148, 948)
  const compact = w < (contact ? 295 : 306)
  const nocturne = ['#060c2e', '#172569', '#3858a3', '#68d8e6', '#374e91', '#1d2b58', '#101a3b']
  const sky = skies[tone].map((c, i) => (night ? mix(c, nocturne[i], i === 3 ? 0.8 : 0.86) : c))
  const horizon = contact ? round(h * 0.8) : h - 66
  return {
    place,
    seed,
    w,
    h,
    horizon,
    night,
    compact,
    relief,
    sky,
    sun: round((contact ? solar : compact ? (place === 'railway' ? 0.48 : 0.29) : solar) * w),
    x: round(clamp(subject * w, 58, w - (compact ? (contact ? 33 : 54) : 42))),
    y: horizon + (contact ? 13 : 8),
    fire: night ? '#ffad68' : '#ff9154',
    light: night ? '#cfffff' : '#fff8bd',
    ink: night ? '#090e2c' : '#171434',
  }
}
