import { profile, pmacUrl } from '../content/profile'
import { href } from '../routes'
import { CopyButton } from './Links'
import { Github, Icon } from './PixelIcon'

export function Contact() {
  const email = profile.email.trim()
  return (
    <section id="contact" aria-labelledby="contact-title">
      <div className="contact-scene">
        <div className="contact-content">
          <h1 id="contact-title">
            <Icon name="star" size={25} />
            来聊聊吧
            <Icon name="star" size={25} />
          </h1>
          <p>
            {email
              ? '欢迎来 GitHub 交流，或直接写信给我。'
              : '欢迎来 GitHub 交流，也可以给运动控制上位机提个建议。'}
          </p>
          <div className="hero-actions">
            <a href={profile.github} className="pixel-button primary" target="_blank" rel="noreferrer">
              <Github /> {profile.githubUser}
            </a>
            {email ? (
              <a href={'mailto:' + email} className="pixel-button secondary">
                写邮件 <Icon name="external" size={17} />
              </a>
            ) : (
              <a
                href={pmacUrl + '/issues'}
                className="pixel-button secondary"
                target="_blank"
                rel="noreferrer"
              >
                项目反馈 <Icon name="external" size={17} />
              </a>
            )}
          </div>
          <div className="contact-links">
            <CopyButton label="复制 GitHub 地址" value={profile.github} />
            <a href={href('resume')}>
              查看简历 <Icon name="arrow" size={17} />
            </a>
          </div>
        </div>
      </div>
      <div className="foot">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <a href={href('home')}>
          回到首页 <Icon name="arrow" size={16} />
        </a>
      </div>
    </section>
  )
}
