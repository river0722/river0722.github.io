import { useLayoutEffect, useRef, useState } from 'react'
import { Search, X, List, ChevronDown, Rss } from 'lucide-react'
import { articles, type Article } from '../content/articles'
import { Experiment } from './Experiments'
import { Icon } from './PixelIcon'
import { feedURL, href, query as params, setQuery, routeFor } from '../routes'
import { Trail } from './Links'
import { StoryTile } from './StoryTile'

function headline(post: Article) {
  return (
    post.phrases?.map((phrase, i) => (
      <span className="title-phrase" key={i}>
        {phrase}
      </span>
    )) ?? post.title
  )
}

const topics = ['全部', ...new Set(articles.map((a) => a.tag))]
const postClass = (a: Article) =>
  'post-tag ' + (a.experiment === 'glass' ? 'refraction' : (a.experiment ?? 'note'))

function BookIcon() {
  return (
    <svg viewBox="0 0 20 17" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#7054bd" d="M0 3h7v1h6V3h7v12h-8v1H8v-1H0z" />
      <path fill="#fff0bd" d="M2 1h5v1h2v11H7v-1H2zM11 2h2V1h5v11h-5v1h-2z" />
      <path fill="#d59671" d="M3 4h4v1H3zM3 7h4v1H3zM13 4h4v1h-4zM13 7h4v1h-4z" />
      <path fill="#f65e66" d="M14 9h2v6h-2z" />
    </svg>
  )
}

export function searchable(a: Article) {
  return [a.tag, a.title, a.summary, a.opening, ...a.sections.flatMap((s) => [s.title, ...s.body])]
    .join(' ')
    .toLowerCase()
}
export function Blog() {
  const feed = feedURL()
  const [topic, updateTopic] = useState(() => {
    const fromAddress = params().get('tag') ?? ''
    return topics.includes(fromAddress) ? fromAddress : topics[0]
  })
  const [query, updateText] = useState(() => params().get('q') ?? '')
  function change(tag: string, text: string) {
    updateTopic(tag)
    updateText(text)
    const next = new URLSearchParams()
    if (tag !== '全部') next.set('tag', tag)
    if (text) next.set('q', text)
    setQuery(next)
  }
  function setQueryText(text: string) {
    change(topic, text)
  }
  const search = useRef<HTMLInputElement>(null)
  const text = query.trim().toLowerCase()
  const shown = articles.filter((a) => (topic === '全部' || topic === a.tag) && searchable(a).includes(text))

  function clear() {
    setQueryText('')
    search.current?.focus()
  }
  return (
    <section className="section blog" id="blog" aria-labelledby="blog-title">
      <div className="section-top">
        <h1 className="section-title" id="blog-title">
          <BookIcon /> 博客
        </h1>
        <div className="post-search">
          <Search aria-hidden="true" size={19} />
          <input
            type="search"
            placeholder="搜索文章"
            value={query}
            ref={search}
            aria-label="搜索文章"
            onChange={(e) => setQueryText(e.target.value)}
          />
          {query && (
            <button onClick={clear} aria-label="清除搜索">
              <X size={18} />
            </button>
          )}
        </div>
      </div>
      <div className="filter-rack">
        <div
          className="filters glass"
          role="group"
          aria-label="博客分类"
          style={{ gridTemplateColumns: 'repeat(' + topics.length + ',1fr)' }}
        >
          <span
            className="filter-slide"
            aria-hidden="true"
            style={{
              width: 'calc((100% - 8px) / ' + topics.length + ')',
              transform: 'translateX(' + 100 * topics.indexOf(topic) + '%)',
            }}
          />
          {topics.map((tag) => (
            <button type="button" key={tag} aria-pressed={topic === tag} onClick={() => change(tag, query)}>
              {tag}
            </button>
          ))}
        </div>
      </div>
      <div className="post-list">
        {shown.map((article, i) => (
          <a
            className="post"
            key={topic + article.slug}
            style={{ animationDelay: Math.min(i * 54, 200) + 'ms' }}
            href={href('blog/' + article.slug)}
          >
            <StoryTile kind={article.experiment} />
            <span className={postClass(article)}>{article.tag}</span>
            <div className="headline">
              <h2 aria-label={article.title}>{headline(article)}</h2>
              <p>{article.summary}</p>
            </div>
            <Icon name="arrow" size={23} />
          </a>
        ))}
        {shown.length === 0 && (
          <div className="no-results" role="status">
            没有找到相关文章。
            <button
              onClick={() => {
                change('全部', '')
                search.current?.focus()
              }}
            >
              查看全部
            </button>
          </div>
        )}
      </div>
      {feed && (
        <a
          className="related feed-link"
          rel="alternate"
          type="application/rss+xml"
          target="_blank"
          href={feed}
        >
          <Rss size={19} /> 用 RSS 订阅
        </a>
      )}
    </section>
  )
}

function backFromArticle() {
  if (typeof window === 'undefined') return 'blog'
  const source = history.state?.collection?.id ?? history.state?.from
  if (typeof source === 'string' && (source.startsWith('projects/') || source === 'lab' || source === 'map'))
    return source
  return 'blog'
}
export function ArticlePage({ post, still }: { post: Article; still: boolean }) {
  const back = backFromArticle()
  const project = post.project ? routeFor('projects/' + post.project) : null
  const [expanded, setExpanded] = useState(false)
  const next = articles[(articles.indexOf(post) + 1) % articles.length]
  const progress = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  useLayoutEffect(() => {
    const chapters = Array.from(document.querySelectorAll<HTMLElement>('.chapter'))
    const story = document.querySelector<HTMLElement>('.story')!
    let frame = 0
    function track() {
      frame = 0
      const distance = Math.max(
        1,
        story.offsetHeight + story.getBoundingClientRect().top + scrollY - innerHeight,
      )
      progress.current!.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / distance)) + ')'
      const edge = innerHeight * 0.38
      let index = 0
      chapters.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= edge) index = i
      })
      if (scrollY >= distance - 4) index = chapters.length - 1
      setAt(index)
    }
    function update() {
      if (!frame) frame = requestAnimationFrame(track)
    }
    const resize = new ResizeObserver(update)
    resize.observe(story)
    window.addEventListener('scroll', update, { passive: true })
    track()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      window.removeEventListener('scroll', update)
    }
  }, [post])
  const internal = post.related?.href.startsWith('#')
  const address = internal
    ? href(post.related!.href.slice(1), post.related!.href === '#postcard' ? '?sky=snow' : '')
    : post.related?.href
  return (
    <article className="section reading">
      <Trail to={back} label={back === 'blog' ? '返回博客' : routeFor(back).label} />
      <div className="reading-progress" ref={progress} aria-hidden="true" />
      <div className="article-head">
        <span className={postClass(post)}>{post.tag}</span>
        <h1 aria-label={post.title}>{headline(post)}</h1>
      </div>
      <div className="reading-grid">
        <aside className="contents" aria-label="文章目录">
          <strong>文章目录</strong>
          <button
            className="contents-toggle"
            aria-controls="chapters"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <List size={20} /> 文章目录 <ChevronDown size={18} />
          </button>
          <div id="chapters">
            {post.sections.map((chapter, i) => (
              <button
                key={chapter.title}
                aria-current={at === i ? 'location' : undefined}
                onClick={() => {
                  setExpanded(false)
                  const heading = document.getElementById('chapter-' + i)!
                  heading.focus({ preventScroll: true })
                  requestAnimationFrame(() =>
                    heading.scrollIntoView({ behavior: still ? 'instant' : 'smooth' }),
                  )
                }}
              >
                {chapter.title}
              </button>
            ))}
          </div>
          <button
            className="to-start"
            onClick={() => window.scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' })}
          >
            回到开头 <Icon name="arrow" size={15} />
          </button>
        </aside>
        <div className="story">
          <p className="opening">{post.opening}</p>
          {post.experiment && <Experiment name={post.experiment} still={still} />}
          {post.sections.map((chapter, i) => (
            <section id={'chapter-' + i} key={chapter.title} className="chapter" tabIndex={-1}>
              <h2>{chapter.title}</h2>
              {chapter.body.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </section>
          ))}
          {post.related && (
            <a
              className="related"
              href={address}
              target={internal ? undefined : '_blank'}
              rel={internal ? undefined : 'noreferrer'}
            >
              {post.related.label}
              <Icon name={internal ? 'arrow' : 'external'} size={17} />
            </a>
          )}
          {project && (
            <a className="project-reference" href={href(project.id)} data-return>
              <span>
                <Icon name="folder" size={20} />
                关联项目
              </span>
              <strong>
                {project.label}
                <Icon name="arrow" size={18} />
              </strong>
            </a>
          )}
          <a href={href('blog/' + next.slug)} className="next-article">
            <span>下一篇</span>
            <strong>
              {next.title}
              <Icon name="arrow" size={19} />
            </strong>
          </a>
        </div>
      </div>
    </article>
  )
}
