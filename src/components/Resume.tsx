import { Printer } from 'lucide-react'
import { interests, profile, projects } from '../content/profile'
import { cases } from '../content/projects'
import { href } from '../routes'
import { Trail } from './Links'
import { CatLogo, Icon, Github } from './PixelIcon'

const highlights: Partial<Record<(typeof projects)[number]['key'], string>> = {
  valley: '用缓存图层和可打断的转场减少切页开销。为技术文章制作五个交互演示，支持在线绘制邮票并导出明信片。',
  pmac: '对照图纸预览与规划轨迹，检查圆弧分段误差。把规划线和反馈线叠在一起，观察转弯处的偏差。',
  esp32: '用色带、触点和指针分别演示显示刷新、触摸坐标和姿态采样。整理驱动初始化到第一帧显示的调用顺序。',
}

export function Resume() {
  return (
    <section className="section resume">
      <Trail to="about" label="关于我" />
      <article className="resume-sheet">
        <header>
          <div className="resume-name">
            <CatLogo />
            <h1>
              {profile.name}
              <span>个人简历</span>
            </h1>
          </div>
          <button className="pixel-button primary print-resume" onClick={() => window.print()}>
            <Printer size={18} />
            打印 / 保存 PDF
          </button>
        </header>
        <div className="resume-contact">
          <span>
            <Icon name="pin" size={17} />
            {profile.location}
          </span>
          <a href={profile.github} target="_blank" rel="noreferrer">
            <Github size={17} />
            github.com/{profile.githubUser}
          </a>
          {profile.email && <a href={'mailto:' + profile.email}>{profile.email}</a>}
        </div>
        <section>
          <h2>教育背景</h2>
          <h3>
            {profile.university} · {profile.major}
          </h3>
          <p>在读。关注运动控制和嵌入式界面，也用网页把硬件与算法原理做成可交互的演示。</p>
        </section>
        <section>
          <h2>技术方向</h2>
          <dl>
            {interests.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.tools.join(' / ')}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h2>代表项目</h2>
          {projects
            .filter((p) => p.key in highlights)
            .map((work) => (
              <div className="cv-project" key={work.key}>
                <h3>
                  <a
                    className={work.url ? undefined : 'local-project'}
                    href={work.url || href('projects/' + work.key)}
                    target={work.url ? '_blank' : undefined}
                    rel={work.url ? 'noreferrer' : undefined}
                  >
                    {work.title} <Icon name={work.url ? 'external' : 'arrow'} size={17} />
                  </a>
                  {!work.url && <span className="print-title">{work.title}</span>}
                  <span>{cases[work.key].stack.slice(0, 3).join(' · ')}</span>
                </h3>
                <p>
                  {work.description}
                  {highlights[work.key]}
                </p>
                {work.url && <span className="print-url">{work.url.replace('https://', '')}</span>}
              </div>
            ))}
        </section>
        <a href={href('contact')} className="related">
          联系我 <Icon name="arrow" size={18} />
        </a>
      </article>
    </section>
  )
}
