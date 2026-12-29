import { useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { Icon, type Glyph } from './PixelIcon'
import { href, routes, query, setQuery, type Route } from '../routes'
import { cases, studies } from '../content/projects'
import { TrailMap } from './TrailMap'
import { searchable } from './Blog'

const paths: { label: string; icon: Glyph; pages: Route[] }[] = [
  {
    label: '关于 River',
    icon: 'heart',
    pages: routes.filter((p) => ['home', 'about', 'resume', 'contact'].includes(p.kind)),
  },
  {
    label: '项目',
    icon: 'folder',
    pages: routes.filter((p) => p.kind === 'project' || p.kind === 'projects'),
  },
  { label: '博客', icon: 'book', pages: routes.filter((p) => p.kind === 'article' || p.kind === 'blog') },
  {
    label: '实验室',
    icon: 'flask',
    pages: routes.filter((p) => ['lab', 'postcard', 'stamp'].includes(p.kind)),
  },
]
function projectText(p: Route) {
  if (!p.project) return ''
  const { key } = p.project
  const item = cases[key]
  return [...item.stack, item.question, item.approach, item.check, ...studies[key].steps.flat()].join(' ')
}
const text = (p: Route) =>
  [p.label, p.description, p.article ? searchable(p.article) : '', projectText(p)].join(' ').toLowerCase()

const index = new Map(routes.map((p) => [p.id, text(p)]))
export function MapPage({ night, still }: { night: boolean; still: boolean }) {
  const [needle, type] = useState(() => query().get('q') ?? '')
  const input = useRef<HTMLInputElement>(null)
  const normalized = needle.trim().toLowerCase().split(/\s+/)
  const results = paths
    .map((group) => ({
      ...group,
      pages: group.pages.filter((p) => normalized.every((part) => index.get(p.id)!.includes(part))),
    }))
    .filter((group) => group.pages.length)
  function change(value: string) {
    type(value)
    setQuery(new URLSearchParams(value ? { q: value } : {}))
  }
  return (
    <section className="section atlas">
      <div className="section-top">
        <h1 className="section-title">
          <Icon name="map" />
          河谷地图
        </h1>
        <div className="post-search">
          <Search aria-hidden="true" size={20} />
          <input
            type="search"
            id="site-search"
            ref={input}
            value={needle}
            aria-label="站内搜索"
            placeholder="搜索页面、项目或文章"
            onChange={(e) => change(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return
              if (e.key === 'Enter') document.querySelector<HTMLAnchorElement>('.map-group a')?.click()
              if (e.key === 'Escape') change('')
            }}
          />
          {needle && (
            <button
              onClick={() => {
                change('')
                input.current?.focus()
              }}
              aria-label="清除搜索"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>
      {!needle.trim() && <TrailMap night={night} still={still} />}
      <div className="map-groups">
        {results.map((group) => (
          <section className="map-group" key={group.label}>
            <h2>
              <Icon name={group.icon} size={25} />
              {group.label}
            </h2>
            {group.pages.map((p) => (
              <a key={p.id} href={href(p.id)}>
                {p.id === 'projects'
                  ? '全部项目'
                  : p.id === 'blog'
                    ? '全部文章'
                    : p.id === 'lab'
                      ? '全部实验'
                      : p.label}
                <Icon name="arrow" size={17} />
              </a>
            ))}
          </section>
        ))}
        {!results.length && (
          <div className="no-results" role="status">
            没有找到匹配的内容。
            <button
              onClick={() => {
                change('')
                input.current?.focus()
              }}
            >
              查看全部
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
export function MissingPage() {
  return (
    <section className="section lost">
      <div className="lost-sign" aria-hidden="true">
        4<Icon name="moon" size={94} />4
      </div>
      <h1>这条小径走到了尽头</h1>
      <div className="hero-actions">
        <a className="pixel-button primary" href={href('home')}>
          <Icon name="home" size={19} />
          回到首页
        </a>
        <a className="pixel-button secondary" href={href('map')}>
          <Icon name="map" size={19} />
          查看地图
        </a>
      </div>
    </section>
  )
}
