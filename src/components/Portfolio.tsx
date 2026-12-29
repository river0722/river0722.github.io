import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { interests, profile, projects } from '../content/profile'
import { Github, Icon } from './PixelIcon'
import { Artwork } from './Artwork'
import { CaseStudy } from './CaseStudy'
import { cases } from '../content/projects'
import { href } from '../routes'
import { useItem } from '../session'
import { Trail } from './Links'
import { Valley } from './Valley'
import { FileText } from 'lucide-react'

export function About({ still, night }: { still: boolean; night: boolean }) {
  const [topic, choose] = useItem('topic', 0)
  const featured = [projects[1], projects[2], projects[0]][topic]
  const group = useRef<HTMLDivElement>(null)
  function keys(e: KeyboardEvent) {
    const count = interests.length
    const index = (
      {
        ArrowRight: (topic + 1) % count,
        ArrowLeft: (topic + count - 1) % count,
        Home: 0,
        End: count - 1,
      } as Record<string, number>
    )[e.key]
    if (index === undefined) return
    e.preventDefault()
    choose(index)
    group.current?.querySelectorAll('button')[index].focus()
  }
  return (
    <section className="about section" id="about" aria-labelledby="about-title">
      <div className="workspace">
        <Artwork scene="studio" night={night} topic={topic} still={still} />
      </div>
      <div className="bio">
        <h1 id="about-title" className="section-title">
          <Icon name="heart" size={34} /> 关于我
        </h1>
        <p>
          你好，我是 {profile.name}，{profile.bio}
        </p>
        <div className="topics glass" role="tablist" aria-label="兴趣方向" onKeyDown={keys} ref={group}>
          <span className="topic-highlight" style={{ transform: 'translateX(' + topic * 100 + '%)' }} />
          {interests.map(({ label }, i) => (
            <button
              key={label}
              id={'topic-' + i}
              type="button"
              role="tab"
              tabIndex={i === topic ? 0 : -1}
              aria-selected={i === topic}
              aria-controls="interest"
              onClick={() => choose(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <div role="tabpanel" id="interest" tabIndex={0} aria-labelledby={'topic-' + topic}>
          <div key={topic} className="topic-details">
            <p>{interests[topic].text}</p>
            <ul className="kit">
              {interests[topic].tools.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="profile-actions">
          <a className="pixel-button primary" href={href('resume')}>
            <FileText size={19} />
            查看简历
          </a>
          <a className="all-projects" href={href('projects/' + featured.key)}>
            {featured.title} <Icon name="arrow" size={17} />
          </a>
        </div>
      </div>
    </section>
  )
}

function ProjectsIcon() {
  return (
    <svg width="39" height="34" viewBox="0 0 20 17" aria-hidden="true" shapeRendering="crispEdges">
      <path fill="#f19450" d="M0 2h1V1h7v1h2v1h8v1h1v11H1v-1H0z" />
      <path fill="#fff2af" d="M3 5h13v6H3z" />
      <path fill="#df704f" d="M1 8h18v1h1v6h-1v1H2v-1H1z" />
      <path fill="#ffcf66" d="M1 7h18v1h1v5h-1v1H2v-1H1z" />
      <path fill="#ffed9c" d="M2 7h17v1H2z" />
    </svg>
  )
}

export function RiverCover({ still, night }: { still: boolean; night: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  return <Valley night={night} still={still} weather="wind" output={canvas} postcard />
}
type Project = (typeof projects)[number]
type GalleryProps = { still: boolean; night: boolean }
function Cover({ project, still, night }: GalleryProps & { project: Project }) {
  return (
    <div className="cover">
      {project.key === 'valley' ? (
        <RiverCover still={still} night={night} />
      ) : (
        <Artwork scene={project.key} still={still} />
      )}
    </div>
  )
}

export function Projects({ still, night }: GalleryProps) {
  function tilt(e: PointerEvent<HTMLElement>) {
    if (still || e.pointerType === 'touch') return
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5,
      y = (e.clientY - rect.top) / rect.height - 0.5
    el.style.setProperty('--turn-x', -y * 8 + 'deg')
    el.style.setProperty('--turn-y', x * 10 + 'deg')
  }
  function reset(e: PointerEvent<HTMLElement>) {
    e.currentTarget.style.removeProperty('--turn-x')
    e.currentTarget.style.removeProperty('--turn-y')
  }
  return (
    <section className="section" id="projects" aria-labelledby="projects-title">
      <div className="section-top">
        <h1 className="section-title" id="projects-title">
          <ProjectsIcon />
          精选项目
        </h1>
        <a
          className="all-projects"
          href={profile.github + '?tab=repositories'}
          rel="noreferrer"
          target="_blank"
        >
          全部仓库 <Icon name="external" size={17} />
        </a>
      </div>

      <div className="projects">
        {projects.map((project) => (
          <article
            key={project.key}
            className={'project project-' + project.key}
            onPointerMove={tilt}
            onPointerLeave={reset}
          >
            <div className="project-body">
              <a className="project-main" href={href('projects/' + project.key)}>
                <Cover project={project} still={still} night={night} />
                <div className="project-meta">
                  <h2>
                    {project.title}
                    <Icon name="arrow" size={20} />
                  </h2>
                  <p>{project.description}</p>
                </div>
              </a>
              <div className="project-base">
                <span className="language">
                  <i style={{ backgroundColor: project.color }} />
                  {project.language}
                </span>
                {project.url ? (
                  <a
                    href={project.url}
                    className="source-link"
                    target="_blank"
                    rel="noreferrer"
                    aria-label={project.title + ' 的 GitHub 仓库'}
                  >
                    <Github size={18} /> GitHub <Icon name="external" size={14} />
                  </a>
                ) : (
                  <a className="source-link" href={href('home')}>
                    <Icon name="home" size={16} /> 体验首页
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export function ProjectPage({ project }: { project: Project }) {
  const study = cases[project.key]
  const next = projects[(projects.findIndex((p) => p.key === project.key) + 1) % projects.length]
  return (
    <article className="section project-page">
      <Trail to="projects" label="全部项目" />
      <div className="detail-lead">
        <div>
          <h1>{project.title}</h1>
          <p>{project.description}</p>
          <ul className="kit">
            {study.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          {project.url ? (
            <a className="pixel-button primary" href={project.url} target="_blank" rel="noreferrer">
              <Github size={19} />
              查看源码 <Icon name="external" size={17} />
            </a>
          ) : (
            <a className="pixel-button primary" href={href('home')}>
              走进河谷 <Icon name="arrow" size={18} />
            </a>
          )}
        </div>
      </div>
      <CaseStudy name={project.key} />
      <section className="project-note">
        <h2>{study.question}</h2>
        <p>{study.approach}</p>
        <p>{study.check}</p>
      </section>
      <a href={href('projects/' + next.key)} className="next-article">
        <span>下一个项目</span>
        <strong>
          {next.title} <Icon name="arrow" size={19} />
        </strong>
      </a>
    </article>
  )
}
