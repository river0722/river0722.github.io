import { useEffect, useState, useRef, type RefObject } from 'react'
import { profile } from '../content/profile'
import { Icon } from './PixelIcon'

const formatter = new Intl.DateTimeFormat('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
  timeZone: profile.timeZone,
})
const calendar = new Intl.DateTimeFormat('zh-CN', {
  month: 'long',
  day: 'numeric',
  weekday: 'short',
  timeZone: profile.timeZone,
})

export function StatusBar({ lens }: { lens: RefObject<HTMLCanvasElement | null> }) {
  const [now, setNow] = useState(() => new Date())
  const [connected, setConnected] = useState(typeof window === 'undefined' || navigator.onLine)
  const [date, setDate] = useState(false)
  const time = typeof window === 'undefined' ? '--:--:--' : formatter.format(now)
  const previous = useRef(time)
  useEffect(() => {
    previous.current = time
  }, [time])
  const today = calendar.format(now).replace(/(周|星期)/, ' $1')
  useEffect(() => {
    let timer = 0
    const tick = () => {
      setNow(new Date())
      clearTimeout(timer)
      if (!document.hidden) timer = window.setTimeout(tick, 1012 - (Date.now() % 1000))
    }
    tick()
    const update = () => setConnected(navigator.onLine)
    document.addEventListener('visibilitychange', tick)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', tick)
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  return (
    <button
      className="glass status-bar"
      type="button"
      aria-pressed={date}
      aria-label={
        (connected ? '网络在线' : '网络离线') +
        '，' +
        profile.location +
        '，' +
        (date ? today + '，切换到时间' : time + '，切换到日期')
      }
      onClick={() => setDate(!date)}
      title={date ? '显示时间' : '显示日期'}
    >
      <canvas aria-hidden="true" className="lens-image" ref={lens} />
      <span className="liquid-shine" aria-hidden="true" />
      <span className="connection">
        <i className={connected ? 'online' : 'offline'} />
        {connected ? '在线' : '离线'}
      </span>
      <span className="location">
        <Icon name="pin" size={16} />
        {profile.location}
      </span>
      <span className="clock-rail">
        {date ? (
          <span className="calendar">{today}</span>
        ) : (
          <time dateTime={time}>
            {[...time].map((d, i) => (
              <b key={i} className={d === ':' ? 'colon' : ''}>
                <i key={d} data-last={d === previous.current[i] ? undefined : previous.current[i]}>
                  {d}
                </i>
              </b>
            ))}
          </time>
        )}
      </span>
      <span className="status-flip">
        <Icon name={date ? 'clock' : 'calendar'} size={16} />
      </span>
    </button>
  )
}
