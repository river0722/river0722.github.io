import { href } from '../routes'
import { Trail } from './Links'
import { readItem, useItem } from '../session'
import { useState, useRef, useEffect, useLayoutEffect } from 'react'
import { Valley } from './Valley'
import { Icon } from './PixelIcon'
import { WeatherSwitch, type WeatherControl } from './WeatherSwitch'
import { front, reverse, printFront, prepareNote } from '../scene/postcard'
import { duringIdle } from '../idle'
import { saveImage } from '../saveImage'

const lines = [
  '把今天的晚霞，留一份给你。',
  '山那边的风，刚刚路过我。',
  '等风停了，我们再走一段。',
  '今天的云，很像一只橘猫。',
  '愿每一次出发，都有星光作伴。',
]
const moon = '今晚的月亮，替我去看你。'
const notes = [
  '刚才看见一颗流星，落进了河里。我替你许了个愿，愿你手里的事，慢慢都有回音。',
  '这里的猫趴在石头上，尾巴一晃一晃。留一张明信片给你，记得也给自己放个短假。',
  '写到这里，山脚的灯一盏盏亮起来了。等下次见面，想听听你这段时间的故事。',
]

const addressee = '未来的我'
export function prepareLetter(night: boolean) {
  return duringIdle(() => prepareNote(readItem('to', addressee), readItem('letter', notes[0]), night))
}
function EnvelopeIcon() {
  return (
    <svg className="mail-symbol" viewBox="0 0 24 24" aria-hidden="true" shapeRendering="crispEdges">
      <path fill="#7c405d" d="M1 5h22v16H1z" />
      <path fill="#fb9668" d="M0 4h24v15H0z" />
      <path fill="#ffe4a5" d="M1 5h22v12H1z" />
      <path fill="#fdb76c" d="M0 18h2v-2h3v-2h3v-2h8v2h3v2h3v2h2v1H0z" />
      <path fill="#da695a" d="M0 4h24v3h-3v2h-3v2h-3v2H9v-2H6V9H3V7H0z" />
      <path fill="#fff2ce" d="M0 4h24v1h-3v2h-3v2h-3v2H9V9H6V7H3V5H0z" />
      <path fill="#ed5656" d="M9 9h2v1h2V9h2v1h1v2h-2v2h-1v1h-2v-1h-1v-2H8v-2h1z" />
    </svg>
  )
}
type Props = WeatherControl & { night: boolean; still: boolean; onTheme: () => void }
export function PostOffice({ night, still, weather, changeWeather, onTheme }: Props) {
  const [back, setBack] = useItem('back', false)
  // An arrival from the stamp studio starts on the reverse. Delay the
  // landscape until the first flip, then keep it mounted for later turns.
  const [showFront, setShowFront] = useState(!back)
  const [stamp, setStamp] = useItem('applied', '')
  const [nearby, setNearby] = useState(false)
  const desk = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const view = new IntersectionObserver(
      (entries) => {
        setNearby(entries[entries.length - 1].isIntersecting)
      },
      { rootMargin: '340px' },
    )
    view.observe(desk.current!)
    return () => view.disconnect()
  }, [])
  const [custom, setCustom] = useItem<string | null>('caption', null)
  const suggestion =
    weather === 'snow'
      ? '攒了一场初雪，想和你一起看。'
      : weather === 'rain'
        ? '有一把伞，刚好够我们躲雨。'
        : night
          ? moon
          : lines[0]
  const caption = custom ?? suggestion
  const [to, setTo] = useItem('to', addressee)
  const [letter, setLetter] = useItem('letter', notes[0])
  const [saved, setSaved] = useState(false)
  const [writing, setWriting] = useState(false)
  const timer = useRef(0)
  const surface = useRef<HTMLCanvasElement>(null)
  const paper = useRef<HTMLCanvasElement>(null)
  const note = useRef<HTMLCanvasElement>(null)
  const frame = useRef(4.2)
  useEffect(() => () => clearTimeout(timer.current), [])
  const printed = useRef<string | undefined>(undefined)
  useLayoutEffect(() => {
    if (back) return
    const key = String(night) + caption
    if (key === printed.current) return
    const draw = () => {
      front(paper.current!, caption, night)
      printed.current = key
      return true
    }
    if (nearby) draw()
    else return duringIdle(draw)
  }, [caption, night, nearby, back])
  useLayoutEffect(() => {
    if (!nearby || !back) return
    const render = () => {
      if (note.current) reverse(note.current, to, letter, night, 1, stamp)
    }
    render()
    if (document.fonts.status !== 'loaded') document.fonts.addEventListener('loadingdone', render)
    return () => document.fonts.removeEventListener('loadingdone', render)
  }, [to, letter, night, nearby, back, stamp])
  function next() {
    if (back) setLetter(notes[(notes.indexOf(letter) + 1) % notes.length])
    else {
      const pool = [suggestion, ...lines.slice(1)]
      setCustom(pool[(pool.indexOf(caption) + 1) % pool.length])
    }
  }
  function flip() {
    if (back) setShowFront(true)
    setBack(!back)
    setSaved(false)
  }
  function save() {
    // High resolution is needed only for the saved image, never for scrolling.
    const print = document.createElement('canvas')
    if (back) reverse(print, to, letter, night, 2, stamp)
    else front(print, caption, night, 2)
    const image = back ? print : printFront(print, night, weather, frame.current)
    saveImage(image, back ? 'river-letter' : 'river-postcard')
    setSaved(true)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setSaved(false), 1750)
  }
  const flipLabel = back ? '翻到正面' : '翻到背面'
  return (
    <section className="section postal-page" id="postcard" aria-labelledby="postal-title">
      <Trail to="lab" label="实验室" />
      <div className="postoffice" ref={desk}>
        <div className="postal-title">
          <h1 id="postal-title" className="section-title">
            <EnvelopeIcon /> 河谷邮局
          </h1>
          <p>
            挑一片喜欢的天空，写下几句想说的话。
            <br />
            把这张明信片留给自己，或送给朋友。
          </p>
        </div>
        <div className="letter-space">
          <div className={'suspended' + (writing ? ' writing' : '')}>
            <span className="postal-orbit" aria-hidden="true">
              <Icon name="star" size={34} />
              <Icon name="star" size={19} />
              <Icon name="star" size={29} />
            </span>
            <button
              type="button"
              className={'paper-flip' + (back ? ' is-back' : '') + (saved ? ' printed' : '')}
              aria-pressed={back}
              aria-label={'明信片，' + flipLabel}
              onClick={flip}
            >
              <span className="postal-front">
                {showFront && (
                  <Valley
                    night={night}
                    weather={weather}
                    still={still || back}
                    output={surface}
                    frame={frame}
                    postcard
                  />
                )}
                <canvas aria-hidden="true" className="paper" ref={paper} />
              </span>
              <canvas className="postal-back" aria-hidden="true" ref={note} />
            </button>
          </div>
        </div>
        <div className="letter-work">
          <div
            key={String(back)}
            className="compose"
            onFocus={() => setWriting(true)}
            onBlur={() => setWriting(false)}
          >
            {!back ? (
              <>
                <div className="climate-row">
                  <button
                    type="button"
                    className="post-day glass"
                    aria-label={night ? '月夜，切换明信片到晚霞' : '晚霞，切换明信片到月夜'}
                    onClick={onTheme}
                  >
                    <Icon name={night ? 'moon' : 'sun'} key={String(night)} size={20} />
                    {night ? '月夜' : '晚霞'}
                  </button>
                  <WeatherSwitch weather={weather} changeWeather={changeWeather} />
                </div>
                <div className="write-line">
                  <label htmlFor="caption">正面题字</label>
                  <button className="change-line" type="button" onClick={next}>
                    <Icon name="shuffle" size={17} /> 换一句
                  </button>
                </div>
                <input
                  id="caption"
                  className="write-input"
                  autoComplete="off"
                  type="text"
                  maxLength={21}
                  value={caption}
                  onChange={(e) => setCustom(e.target.value)}
                  placeholder="给此刻的风景留一句话"
                />
              </>
            ) : (
              <>
                <div className="address">
                  <label htmlFor="addressee">写给</label>
                  <input
                    id="addressee"
                    className="write-input"
                    autoComplete="off"
                    maxLength={10}
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    placeholder="收信人"
                  />
                  <button className="change-line" type="button" onClick={next}>
                    <Icon name="shuffle" size={17} /> 换一封
                  </button>
                </div>
                <textarea
                  aria-label="背面留言"
                  rows={3}
                  maxLength={54}
                  value={letter}
                  className="write-input"
                  onChange={(e) => setLetter(e.target.value)}
                  placeholder="把想说的写在这里"
                />
              </>
            )}
          </div>
          <div className="postal-actions">
            <button className="pixel-button primary" type="button" onClick={save} aria-live="polite">
              <Icon name={saved ? 'check' : 'download'} size={18} />
              {saved ? '已生成' : back ? '保存背面' : '保存正面'}
            </button>
            <button type="button" className="turn-letter" onClick={flip}>
              <svg aria-hidden="true" width="23" height="23" viewBox="0 0 18 18" shapeRendering="crispEdges">
                <path
                  fill="currentColor"
                  d="M3 3h4V1h2v1h1v1h1v2h-1v1H9v1H7V5H4v1H3v6h2v2H2v-1H1V5h1V4h1zM15 15h-4v2H9v-1H8v-1H7v-2h1v-1h1v-1h2v2h3v-1h1V6h-2V4h3v1h1v8h-1v1h-1z"
                />
              </svg>
              {flipLabel}
            </button>
          </div>
          <div className="mail-actions">
            <a href={href('lab/stamp')}>
              <Icon name="envelope" size={18} />
              {stamp ? '修改邮票' : '设计邮票'}
            </a>
            {stamp && <button onClick={() => setStamp('')}>恢复默认邮票</button>}
          </div>
        </div>
      </div>
    </section>
  )
}
