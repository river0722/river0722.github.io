import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check, Link2, X } from 'lucide-react'
import { href, routeFor } from '../routes'
import { profile } from '../content/profile'
import { Icon, Github } from './PixelIcon'

export function CopyButton({ label, value }: { label?: string; value?: string }) {
  const [copied, setCopied] = useState(false)
  const [manual, setManual] = useState('')
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  async function copy() {
    const text = value ?? location.href
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setManual(text)
    }
  }
  return (
    <div className="copy-wrap">
      <button type="button" className="copy-link" onClick={copy} aria-live="polite">
        {copied ? <Check size={19} /> : <Link2 size={19} />}
        {copied
          ? '已复制'
          : (label ??
            (typeof location !== 'undefined' && location.protocol === 'file:' ? '复制本地地址' : '复制链接'))}
      </button>
      {manual && (
        <div className="manual-copy">
          <input
            aria-label="可复制地址"
            value={manual}
            readOnly
            autoFocus
            onFocus={(e) => e.target.select()}
          />
          <button aria-label="关闭地址" onClick={() => setManual('')}>
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  )
}

export function Trail({ to, label, copy = true }: { to: string; label?: string; copy?: boolean }) {
  return (
    <div className="trail">
      <a data-return href={href(to)}>
        <ArrowLeft size={19} />
        {label ?? routeFor(to).label}
      </a>
      {copy && <CopyButton />}
    </div>
  )
}

export function PageFooter() {
  return (
    <footer className="site-foot">
      <a href={href('home')} className="foot-name">
        <Icon name="home" size={18} />
        {profile.name}
      </a>
      <div>
        <a href={href('map')}>
          <Icon name="map" size={18} />
          河谷地图
        </a>
        <a href={href('contact')}>联系我</a>
        <a href={profile.github} target="_blank" rel="noreferrer">
          <Github size={18} />
          GitHub
        </a>
      </div>
    </footer>
  )
}
