import { useEffect, useRef, useState } from 'react'
import { makeLens } from '../scene/lens'
import { Pixel, cos, round, sin, random, mod, sparkle } from '../scene/pixel'
import type { Article } from '../content/articles'

function Wave({ still }: { still: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [amplitude, setAmplitude] = useState(6)
  const amount = useRef(amplitude)
  const paint = useRef(() => {})
  useEffect(() => {
    amount.current = amplitude
    paint.current()
  }, [amplitude])
  useEffect(() => {
    const p = new Pixel(320, 112, canvas.current!)
    const shore = new Pixel(360, 57)
    shore.rect(
      0,
      0,
      360,
      57,
      shore.gradient(0, 57, [
        [0, '#353584'],
        [0.48, '#d1609a'],
        [0.9, '#ffd186'],
        [1, '#ffd881'],
      ]),
    )
    shore.glow(185, 40, 80, '#ffb861', 0.83)
    shore.oval(185, 34, 17, 17, '#fff3b8')
    shore.poly(
      [
        [0, 12],
        [34, 38],
        [59, 26],
        [95, 42],
        [121, 34],
        [152, 52],
        [177, 56],
        [213, 50],
        [231, 40],
        [238, 43],
        [265, 24],
        [301, 34],
        [338, 22],
        [360, 32],
        [360, 57],
        [0, 57],
      ],
      '#99528e',
    )
    shore.poly(
      [
        [0, 22],
        [48, 42],
        [79, 46],
        [107, 37],
        [157, 57],
        [0, 57],
      ],
      '#453477',
    )
    shore.poly(
      [
        [360, 11],
        [271, 47],
        [261, 41],
        [218, 57],
        [360, 57],
      ],
      '#453477',
    )
    shore.rect(0, 56, 360, 1, '#ffdb9f')
    p.paste(shore, -20)
    let time = 0,
      last = 0,
      id = 0,
      seen = false
    function draw() {
      const a = amount.current
      for (let j = 0; j < 56; j++) {
        const dx = round(
          a * (0.35 * sin(time * 1.75 + j * 0.71) + 0.65 * cos(time * 3.28 + j * 2.19)) * (0.39 + j / 50),
        )
        p.ctx.drawImage(shore.canvas, 20 + dx, 55 - j, 320, 1, 0, 56 + j, 320, 1)
      }
      p.rect(
        0,
        56,
        320,
        56,
        p.gradient(56, 112, [
          [0, '#39276230'],
          [1, '#26205c71'],
        ]),
      )
      for (let j = 0; j < 34 && a > 0; j++) {
        p.ctx.globalAlpha = (0.55 + sin(j * 5.3 + time * 2) * 0.44) * Math.min(1, a / 6)
        p.rect(
          163 + a * sin(time + j * 12.2) * 1.7,
          57 + j * 1.32,
          2 + a * cos(j + time * 0.1) ** 2,
          1,
          '#ffdc81',
        )
      }
      p.ctx.globalAlpha = 1
    }
    function animate(now: number) {
      if (!seen || still) return
      if (now - last >= 40) {
        time += last ? Math.min((now - last) / 1000, 0.1) : 0
        last = now
        draw()
      }
      id = requestAnimationFrame(animate)
    }
    paint.current = draw
    const obs = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting
      cancelAnimationFrame(id)
      animate(performance.now())
    })
    obs.observe(canvas.current!)
    draw()
    return () => {
      cancelAnimationFrame(id)
      obs.disconnect()
    }
  }, [still])
  return (
    <div className="experiment">
      <canvas ref={canvas} role="img" aria-label="夕阳和山脉在河水中的实时倒影" />
      <label htmlFor="amplitude">
        波幅 <output>{amplitude} 像素</output>
      </label>
      <input
        type="range"
        id="amplitude"
        min={0}
        max={12}
        value={amplitude}
        onChange={(e) => setAmplitude(Number(e.target.value))}
      />
    </div>
  )
}

function Arc() {
  const [segments, setSegments] = useState(4)
  const error = 10 * (1 - Math.cos(Math.PI / (2 * segments)))
  const points = Array.from({ length: segments + 1 }, (_, i) => ({
    x: 150 - 109 * cos((i * Math.PI) / segments),
    y: 124 - 109 * sin((i * Math.PI) / segments),
  }))
  return (
    <div className="experiment">
      <svg viewBox="0 0 300 141" role="img" aria-label={'半圆和由' + segments + '段直线构成的折线'}>
        <defs>
          <pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse">
            <path d="M 12 0 H 0 V 12" fill="none" stroke="#39426c" strokeWidth=".67" />
          </pattern>
        </defs>
        <rect width="300" height="141" fill="#121c41" />
        <rect width="300" height="141" fill="url(#grid)" />
        <path d="M41 124 a109 109 0 0 1 218 0" stroke="#54b4ff" strokeWidth="3.2" fill="none" />
        <polyline
          points={points.map((p) => p.x + ',' + p.y).join(' ')}
          stroke="#ffcb65"
          strokeWidth="1.45"
          fill="none"
        />
        {points.map(({ x, y }, i) => (
          <circle key={i} cx={x} cy={y} r={segments > 20 ? 1.65 : 2.45} fill="#fff6d5" />
        ))}
      </svg>
      <label htmlFor="segments">
        分成 {segments} 段 <output>误差 {error.toFixed(5)} mm</output>
      </label>
      <input
        type="range"
        min={2}
        max={48}
        id="segments"
        value={segments}
        onChange={(e) => setSegments(Number(e.target.value))}
      />
    </div>
  )
}

const steps = [
  ['驱动', 'Driver_Init', '准备外设与总线，启动后台采样任务。'],
  ['屏幕', 'LCD_Init', '完成屏幕驱动的初始化，等待图形数据。'],
  ['界面', 'LVGL_Init', '接入图形库，再调用 Lvgl_Example1 创建示例。'],
  ['刷新', 'lv_timer_handler', '处理定时任务和界面更新，循环继续运行。'],
]

function Board() {
  const [step, setStep] = useState(0)
  return (
    <div className="experiment board">
      <div className="stages">
        {steps.map(([name], i) => (
          <button key={name} aria-pressed={i === step} onClick={() => setStep(i)}>
            {name}
          </button>
        ))}
      </div>
      <div className="stage-body" aria-live="polite" key={step}>
        <code>{steps[step][1]}()</code>
        <p>{steps[step][2]}</p>
      </div>
    </div>
  )
}

function SkyLesson({ glass, still }: { glass: boolean; still: boolean }) {
  const [strength, setStrength] = useState(88)
  const current = useRef(strength)
  const surface = useRef<HTMLCanvasElement>(null)
  const pane = useRef<HTMLCanvasElement>(null)
  const refresh = useRef(() => {})
  useEffect(() => {
    current.current = strength
    refresh.current()
  }, [strength])
  useEffect(() => {
    const canvas = surface.current!
    const p = new Pixel(300, 118, canvas)
    const bend = pane.current ? makeLens(canvas, pane.current) : undefined
    const rgb = glass ? ['#353774', '#ab6ca1', '#fead78'] : ['#090e30', '#33499c', '#61b6e0']
    const background = new Pixel(300, 118)
    const rng = random(108)
    background.rect(
      0,
      0,
      300,
      118,
      background.gradient(0, 118, [
        [0, rgb[0]],
        [0.58, rgb[1]],
        [1, rgb[2]],
      ]),
    )
    background.glow(204, 64, 65, glass ? '#ffb973' : '#7ddcff', 0.84)
    background.oval(204, 64, 22, 22, glass ? '#ffedac' : '#cbe9ff')
    for (let i = 0; i < 103; i++) {
      const x = rng() * 300,
        y = rng() * 67
      if (Math.hypot(x - 204, y - 64) > 25) background.dot(x, y, rng() > 0.4 ? '#ffffe4' : '#ffd7c9')
    }
    for (let j = 0; j < 2; j++) {
      const col = glass ? ['#754784', '#342959'][j] : ['#364c99', '#17245a'][j]
      for (let i = 0; i < 300; i++) {
        const y = 82 + 17 * j + sin(i * 0.044 + j) * 8 + cos(i * 0.089 + j) * 3 + rng() * 2
        background.rect(i, y, 1, 118 - y, col)
        if (!glass && rng() > 0.5) background.rect(i, y - rng() * 9, 1, 9, col)
      }
    }
    const dots = Array.from({ length: 180 }, () => ({
      x: rng() * 300,
      y: rng() * 118,
      k: rng() ** 1.5,
      phi: rng() * 6.28,
    }))
    let elapsed = 0,
      raf = 0,
      prev = 0,
      visible = false
    function paint(force = false) {
      const intensity = current.current / 100
      p.paste(background)
      if (glass) {
        for (let i = 0; i < 23; i++) {
          const x = mod(15 * i + elapsed * 7, 330) - 15
          p.line(x, 0, x + 7, 118, '#fffbd67f')
        }
        for (let j = 0; j < 3; j++) {
          const x = mod(278 + 99 * j - elapsed * 16, 315) - 5
          const y = 63 + sin(elapsed * 1.3 + j) * 10
          p.glow(x, y, 12, '#ffcf75', 0.8)
          sparkle(p, x, y, 4, '#fff9d8')
        }
        bend?.(performance.now(), still || force, intensity)
      } else {
        for (const dot of dots) {
          const d = 0.28 + (dot.k - 0.28) * intensity
          const x = mod(dot.x + elapsed * (4 + d * 13) + sin(elapsed + dot.phi) * 6 * d, 300)
          const y = mod(dot.y + elapsed * (11 + 36 * d), 118)
          p.ctx.globalAlpha = 0.46 + 0.5 * d
          if (d > 0.86) sparkle(p, x, y, 1.57, '#f3fbff')
          else p.rect(x, y, 1 + d * 0.7, 1 + d * 0.7, '#f3fbff')
        }
        p.ctx.globalAlpha = 1
      }
    }
    function animate(now: number) {
      if (!visible || still) return
      if (!prev || now - prev >= 42) {
        elapsed += prev ? Math.min(0.1, (now - prev) / 1000) : 0
        prev = now
        paint()
      }
      raf = requestAnimationFrame(animate)
    }
    const obs = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting
      cancelAnimationFrame(raf)
      prev = 0
      animate(performance.now())
    })
    const resize = new ResizeObserver(() => paint(true))
    resize.observe(canvas)
    refresh.current = () => paint(true)
    obs.observe(canvas)
    paint(true)
    return () => {
      cancelAnimationFrame(raf)
      obs.disconnect()
      resize.disconnect()
    }
  }, [still, glass])
  return (
    <div className="experiment">
      <div className="sky-lesson">
        <canvas
          ref={surface}
          role="img"
          aria-label={glass ? '透过玻璃观察线条和星光的弯曲' : '远近不同的雪花掠过月夜的山谷'}
        />
        {glass && (
          <div className="lesson-lens glass">
            <canvas aria-hidden="true" ref={pane} />
          </div>
        )}
      </div>
      <label htmlFor="sky-strength">
        {glass ? '折射强度' : '远近差异'} <output>{strength}%</output>
      </label>
      <input
        type="range"
        id="sky-strength"
        min={0}
        max={100}
        value={strength}
        onChange={(e) => setStrength(Number(e.target.value))}
      />
    </div>
  )
}

export function Experiment({ name, still }: { name: NonNullable<Article['experiment']>; still: boolean }) {
  if (name === 'depth' || name === 'glass') return <SkyLesson glass={name === 'glass'} still={still} />
  if (name === 'water') return <Wave still={still} />
  if (name === 'arc') return <Arc />
  return <Board />
}
