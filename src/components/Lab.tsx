import { useRef, useState, type PointerEvent, type KeyboardEvent } from 'react'
import { Eraser, Redo2, Undo2 } from 'lucide-react'
import { articles } from '../content/articles'
import { blank, inks, paintStamp, templates } from '../content/stamps'
import { readItem, writeItem } from '../session'
import { href } from '../routes'
import { saveImage } from '../saveImage'
import { Trail } from './Links'
import { Icon } from './PixelIcon'
import { RiverCover } from './Portfolio'
import { StoryTile } from './StoryTile'

function MiniStamp({ pixels }: { pixels: string }) {
  const paths = inks.map(() => '')
  for (let i = 0; i < 256; i++) {
    const ink = Number(pixels[i])
    if (ink) paths[ink] += 'M' + (i % 16) + ' ' + Math.floor(i / 16) + 'h1v1h-1z'
  }
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
      {paths.map((d, i) => (d ? <path key={i} d={d} fill={inks[i][1]} /> : null))}
    </svg>
  )
}

export function Lab({ night, still }: { night: boolean; still: boolean }) {
  return (
    <section className="section lab">
      <div className="section-top">
        <h1 className="section-title">
          <Icon name="flask" />
          河谷实验室
        </h1>
      </div>
      <div className="benches">
        <a className="bench-card postal-bench" href={href('postcard')}>
          <div className="mini-card">
            <RiverCover still={still} night={night} />
            <Icon name="heart" size={14} />
          </div>
          <div>
            <h2>河谷邮局</h2>
            <p>挑一片天空，写一张可以带走的明信片。</p>
            <span className="go-make">
              写明信片 <Icon name="arrow" size={18} />
            </span>
          </div>
        </a>
        <a className="bench-card stamp-bench" href={href('lab/stamp')}>
          <div className="sample-stamp">
            <MiniStamp pixels={readItem('pixels', templates[0].pixels) || templates[0].pixels} />
          </div>
          <div>
            <h2>像素邮票</h2>
            <p>用 16 × 16 个像素画一枚邮票，贴到信的背面。</p>
            <span className="go-make">
              画一枚邮票 <Icon name="arrow" size={18} />
            </span>
          </div>
        </a>
      </div>
      <h2 className="bench-heading">文章里的小实验</h2>
      <div className="demos">
        {articles
          .filter((a) => a.experiment)
          .map((a) => (
            <a key={a.slug} href={href('blog/' + a.slug)} className="demo-link">
              <StoryTile kind={a.experiment} />
              <span>
                {
                  {
                    water: '水面倒影',
                    arc: '圆弧分段',
                    board: '圆屏启动',
                    glass: '玻璃折射',
                    depth: '雪景远近',
                  }[a.experiment!]
                }
              </span>
              <Icon name="arrow" size={16} />
            </a>
          ))}
      </div>
    </section>
  )
}

export function StampEditor() {
  const [drawing, setDrawing] = useState(() => readItem('pixels', templates[0].pixels))
  const [ink, pick] = useState(3)
  const [cursor, setCursor] = useState(0)
  const [past, remember] = useState<string[]>([])
  const [future, redo] = useState<string[]>([])
  const board = useRef<HTMLDivElement>(null)
  const points = useRef(drawing)
  const stroke = useRef<{ id: number; before: string; last: number } | undefined>(undefined)
  const empty = drawing === blank
  function update(pixels: string) {
    points.current = pixels
    setDrawing(pixels)
  }
  function saveChange(before: string) {
    if (before === points.current) return
    remember((prev) => [...prev.slice(-49), before])
    redo([])
    writeItem('pixels', points.current)
    document.dispatchEvent(new Event('river:stamp'))
  }
  function replace(pixels: string) {
    const prior = points.current
    update(pixels)
    saveChange(prior)
  }
  function history(back: boolean) {
    const source = back ? past : future
    const to = source.at(-1)
    if (!to) return
    if (back) {
      redo([...future, drawing])
      remember(past.slice(0, -1))
    } else {
      remember([...past, drawing])
      redo(future.slice(0, -1))
    }
    update(to)
    writeItem('pixels', to)
    document.dispatchEvent(new Event('river:stamp'))
  }
  function dot(from: number, to: number) {
    const output = points.current.split('')
    const x0 = from % 16,
      y0 = from >> 4
    const dx = (to % 16) - x0,
      dy = (to >> 4) - y0
    const length = Math.max(1, Math.abs(dx), Math.abs(dy))
    for (let i = 0; i <= length; i++)
      output[Math.round(y0 + (dy * i) / length) * 16 + Math.round(x0 + (dx * i) / length)] = String(ink)
    update(output.join(''))
  }
  function draw(e: PointerEvent<HTMLDivElement>) {
    const state = stroke.current
    if (!state || e.pointerId !== state.id) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * 16)
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * 16)
    if (x < 0 || x > 15 || y < 0 || y > 15) {
      state.last = -1
      return
    }
    const dest = x + y * 16
    if (dest === state.last) return
    dot(state.last < 0 ? dest : state.last, dest)
    state.last = dest
  }
  function finish(e: PointerEvent<HTMLDivElement>) {
    if (!stroke.current || e.pointerId !== stroke.current.id) return
    saveChange(stroke.current.before)
    stroke.current = undefined
  }
  function keys(e: KeyboardEvent<HTMLDivElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      history(!e.shiftKey)
      return
    }
    const x = cursor % 16,
      y = cursor >> 4
    const dest = (
      {
        ArrowRight: y * 16 + Math.min(x + 1, 15),
        ArrowLeft: y * 16 + Math.max(0, x - 1),
        ArrowUp: Math.max(y - 1, 0) * 16 + x,
        ArrowDown: Math.min(y + 1, 15) * 16 + x,
        Home: y * 16,
        End: y * 16 + 15,
      } as Record<string, number>
    )[e.key]
    if (dest === undefined) return
    e.preventDefault()
    setCursor(dest)
    board.current?.querySelectorAll('button')[dest].focus({ preventScroll: true })
  }
  function save() {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1024
    paintStamp(canvas.getContext('2d')!, drawing, 0, 0, 64)
    saveImage(canvas, 'river-stamp')
  }
  return (
    <section className="section editor">
      <Trail to="lab" label="实验室" />
      <div className="stamp-station">
        <div className="paint-panel">
          <div
            className="pixel-grid"
            role="grid"
            aria-label="邮票画布"
            ref={board}
            onKeyDown={keys}
            onPointerDown={(e) => {
              if (e.button !== 0 || !e.isPrimary || stroke.current) return
              e.preventDefault()
              e.currentTarget.setPointerCapture(e.pointerId)
              stroke.current = { id: e.pointerId, before: points.current, last: -1 }
              draw(e)
            }}
            onPointerMove={draw}
            onPointerUp={finish}
            onPointerCancel={finish}
            onLostPointerCapture={finish}
          >
            {Array.from({ length: 16 }, (_, row) => (
              <div role="row" key={row}>
                {Array.from({ length: 16 }, (_, col) => {
                  const index = row * 16 + col
                  const color = inks[Number(drawing[index])]
                  return (
                    <button
                      key={index}
                      role="gridcell"
                      type="button"
                      aria-label={row + 1 + ' 行 ' + (col + 1) + ' 列，' + color[0]}
                      tabIndex={cursor === index ? 0 : -1}
                      style={{ backgroundColor: color[1] }}
                      onFocus={() => setCursor(index)}
                      onClick={(e) => {
                        if (e.detail) return
                        const before = points.current
                        dot(index, index)
                        saveChange(before)
                      }}
                    />
                  )
                })}
              </div>
            ))}
          </div>
          <div className="edit-tools">
            <button disabled={!past.length} onClick={() => history(true)}>
              <Undo2 size={18} />
              撤销
            </button>
            <button disabled={!future.length} onClick={() => history(false)}>
              <Redo2 size={18} />
              重做
            </button>
            <button disabled={empty} onClick={() => replace(blank)}>
              清空画布
            </button>
          </div>
        </div>
        <div className="inkbox">
          <h1 className="section-title">像素邮票</h1>
          <p>选个图案接着画，或从一张空白邮票开始。</p>
          <div className="presets">
            {templates.map((t) => (
              <button
                className="motif"
                key={t.name}
                onClick={() => replace(t.pixels)}
                aria-pressed={drawing === t.pixels}
              >
                <MiniStamp pixels={t.pixels} />
                {t.name}
              </button>
            ))}
          </div>
          <div className="swatches" role="group" aria-label="颜料">
            {inks.map(([name, color], i) => (
              <button
                aria-label={i ? name : '橡皮擦'}
                title={i ? name : '橡皮擦'}
                aria-pressed={i === ink}
                className={i ? '' : 'eraser'}
                style={{ backgroundColor: color }}
                key={name}
                onClick={() => pick(i)}
              >
                {!i && <Eraser size={23} />}
              </button>
            ))}
          </div>
          <div className="stamp-actions">
            {empty ? (
              <button disabled className="pixel-button primary">
                贴到明信片
              </button>
            ) : (
              <a
                href={href('postcard')}
                className="pixel-button primary"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                  writeItem('applied', drawing)
                  writeItem('back', true)
                }}
              >
                贴到明信片 <Icon name="arrow" size={17} />
              </a>
            )}
            <button onClick={save} disabled={empty} className="download-stamp">
              <Icon name="download" size={18} />
              保存 PNG
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
