import { expect, test, type Page } from '@playwright/test'
import { resolve } from 'node:path'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import AxeBuilder from '@axe-core/playwright'
import { articles } from '../src/content/articles'
import { folder, routes, titleFor } from '../src/routes'
import { navigation, profile, projects } from '../src/content/profile'

const pageErrors = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page }) => {
  const errors: string[] = []
  pageErrors.set(page, errors)
  page.on('pageerror', (err) => errors.push(err.message))
})
test.afterEach(async ({ page }) => {
  expect(pageErrors.get(page)).toEqual([])
})

async function sceneFingerprint(page: Page) {
  return page.locator('.valley').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL().slice(-3500))
}

test('home, status, theme switch, ambience, immersive view and pause', async ({ page, context }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: "Hi, I'm River" })).toBeVisible()
  await expect(page.locator('.status-bar time')).toHaveText(/^\d\d:\d\d:\d\d$/)
  const time = await page.locator('.status-bar time').textContent()
  await expect(page.locator('.status-bar time')).not.toHaveText(time!)
  const before = await sceneFingerprint(page)
  await expect.poll(() => sceneFingerprint(page)).not.toBe(before)
  await page.getByRole('button', { name: '暂停动画' }).click()
  await expect(page.locator('.site')).toHaveClass(/still/)
  const frozen = await sceneFingerprint(page)
  await page.waitForTimeout(230)
  expect(await sceneFingerprint(page)).toBe(frozen)
  await page.getByRole('button', { name: '播放动画' }).click()
  await page.getByRole('button', { name: '切换到月夜', exact: true }).click()
  await expect(page.locator('.site')).toHaveClass(/night/)
  await page.getByRole('button', { name: '开启河谷环境音' }).click()
  await expect(page.locator('.audio')).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: '关闭河谷环境音' }).click()
  await expect(page.locator('.audio')).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('button', { name: '欣赏风景' }).click()
  await expect(page.locator('.hero-content')).toHaveCSS('opacity', '0')
  await page.keyboard.press('Escape')
  await expect(page.locator('.hero-content')).toHaveCSS('opacity', '1')
  await page.reload()
  await expect(page.locator('.site')).toHaveClass(/night/)
  await page.getByRole('button', { name: '切换到晚霞', exact: true }).click()
  await expect(page.locator('.site')).not.toHaveClass(/night/)
  await context.setOffline(true)
  await expect(page.locator('.connection')).toHaveText('离线')
  await context.setOffline(false)
  await expect(page.locator('.connection')).toHaveText('在线')
})

test('small screens, landscape phones and tablets keep controls and art in bounds', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  for (const [width, height] of [
    [320, 568],
    [360, 740],
    [375, 615],
    [340, 650],
    [360, 690],
    [461, 710],
    [480, 660],
    [790, 1000],
    [921, 750],
    [1090, 720],
    [375, 667],
    [600, 600],
    [575, 596],
    [750, 720],
    [820, 1180],
    [393, 852],
    [430, 932],
    [568, 320],
    [667, 375],
    [844, 390],
    [760, 760],
    [768, 1024],
    [912, 760],
    [1024, 768],
    [1280, 720],
    [1536, 864],
    [2560, 1080],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(page.locator('.hero-actions').first()).toBeVisible()
    const issues = await page.evaluate(() => {
      const overflow: string[] = []
      if (document.documentElement.scrollWidth > innerWidth) overflow.push('document')
      for (const selector of [
        '.hero-content h1',
        '.sparkle-group svg',
        '.intro-line',
        '.status-bar',
        '.hero-actions',
        '.pixel-button',
        '.brand',
        '.scene-controls',
        '.utilities',
        '.cover',
        '.topics',
        '.map-key',
        '.contact-content a',

        '.section-top',
        '.post-search',
        '.weather-switch',
        '.filters',
        '.project-base',
        '.postal-actions',
        '.climate-row',
        '.letter-work',
        '.kit',

        '.topic-details p',
      ]) {
        document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
          const r = el.getBoundingClientRect()
          // Decorative stars sit outside the heading by design. Their own
          // bounds, like the letters, must still be fully inside the viewport.
          const right = Math.max(r.right, r.left + el.scrollWidth)
          if (
            r.left < -1 ||
            right > innerWidth + 1 ||
            (el.tagName !== 'H1' && el.scrollWidth > el.clientWidth + 3)
          )
            overflow.push(
              selector +
                ': ' +
                Math.round(r.left) +
                '..' +
                Math.round(r.right) +
                ' ' +
                el.clientWidth +
                '/' +
                el.scrollWidth,
            )
        })
      }
      if (document.querySelector('.primary')!.getBoundingClientRect().height > 65)
        overflow.push('button wrapping')
      const bar = document.querySelector('.site-header')!.getBoundingClientRect()
      const status = document.querySelector('.status-bar')!.getBoundingClientRect()
      if (status.top < bar.bottom) overflow.push('header overlap ' + status.top + ' ' + bar.bottom)
      const bottomLeft = document.querySelector('.compact')!.getBoundingClientRect()
      const mainButton = document.querySelector('.hero .primary')!.getBoundingClientRect()
      const down = document.querySelector('.scroll-down')!.getBoundingClientRect()
      const other = document.querySelector('.scene-controls')!.getBoundingClientRect()
      const brand = document.querySelector('.brand')!.getBoundingClientRect()
      const nav = document.querySelector('.nav')!.getBoundingClientRect()
      const icons = document.querySelector('.utilities')!.getBoundingClientRect()
      if (innerWidth > 760 && (brand.right > nav.left || icons.left < nav.right))
        overflow.push('navigation overlaps utilities')
      if (mainButton.bottom > bottomLeft.top)
        overflow.push('hero overlaps controls ' + mainButton.bottom + ' / ' + bottomLeft.top)
      if (bottomLeft.right > down.left || other.left < down.right)
        overflow.push('weather or camera overlaps down button')
      return overflow
    })
    expect.soft(issues, width + 'x' + height).toEqual([])
  }
})

test('the status lens samples live colour, the clock flips and the weather changes', async ({ page }) => {
  await page.goto('/')
  const status = page.locator('.status-bar')
  const lens = page.locator('.lens-image')
  await expect
    .poll(() =>
      lens.evaluate((el: HTMLCanvasElement) => {
        const rgba = el.getContext('2d')!.getImageData(Math.floor(el.width / 2), 10, 1, 1).data
        return rgba[3] === 255 && rgba[2] > 12
      }),
    )
    .toBe(true)
  await status.click()
  await expect(page.locator('.calendar')).toContainText(/周|星期/)
  await status.click()
  await expect(status.locator('time')).toBeVisible()
  const group = page.getByRole('group', { name: '河谷天气' })
  await page.locator('.scene-controls button').nth(1).click()
  const wind = await sceneFingerprint(page)
  await group.getByRole('button', { name: '细雨' }).click()
  await expect(page.locator('.site')).toHaveAttribute('data-weather', 'rain')
  const rain = await sceneFingerprint(page)
  expect(rain).not.toEqual(wind)
  await group.getByRole('button', { name: '飘雪' }).click()
  await expect(page.locator('.site')).toHaveAttribute('data-weather', 'snow')
  expect(await sceneFingerprint(page)).not.toEqual(rain)
  await group.getByRole('button', { name: '微风' }).click()
  expect(await sceneFingerprint(page)).toEqual(wind)
  await group.getByRole('button', { name: '飘雪' }).click()
  await page.locator('nav a[href="/lab/"]').click()
  await page.locator('.postal-bench').click()
  await expect(page.locator('.climate-row .weather-switch button').last()).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

async function exportPng(page: Page, selector: string, fileName: string) {
  const [item] = await Promise.all([page.waitForEvent('download'), page.locator(selector).click()])
  expect(item.suggestedFilename()).toBe(fileName)
  const bytes = await readFile(await item.path())
  expect(bytes.toString('ascii', 1, 4)).toBe('PNG')
  expect(bytes.length).toBeGreaterThan(fileName === 'river-stamp.png' ? 700 : 30000)
  return [bytes.readUint32BE(16), bytes.readUint32BE(20)]
}

test('postcard deep link paints, flips, accepts edits and downloads both sides plus wallpaper', async ({
  page,
}) => {
  await page.goto('/#postcard')
  const surface = page.locator('.card-landscape')
  await expect(surface).toHaveAttribute('width', '507')
  await expect
    .poll(() =>
      surface.evaluate((el: HTMLCanvasElement) => {
        const pixel = el.getContext('2d')!.getImageData(20, 20, 1, 1).data
        return pixel[2]
      }),
    )
    .toBeGreaterThan(50)
  await page.locator('.post-day').click()
  await page.locator('.climate-row .weather-switch button').nth(1).click()
  await expect(page.locator('.site')).toHaveAttribute('data-weather', 'rain')
  await page.locator('#caption').fill('雨停以后，河谷见。')
  expect(await exportPng(page, '.postal-actions .primary', 'river-postcard.png')).toEqual([2200, 1720])
  await page.locator('.turn-letter').click()
  await expect(page.locator('.paper-flip')).toHaveAttribute('aria-pressed', 'true')
  await page.locator('#addressee').fill('河谷里的朋友')
  await page.locator('textarea').fill('我在星空下画了一场雪。')
  expect(await exportPng(page, '.postal-actions .primary', 'river-letter.png')).toEqual([2200, 1720])
  await page.locator('.paper-flip').click()
  await expect(page.locator('#caption')).toHaveValue('雨停以后，河谷见。')
  await page.locator('nav a[href="/"]').click()
  await expect(page.locator('.status-bar')).toBeInViewport()
  const [w, h] = await exportPng(page, '.save-landscape', 'river-wallpaper.png')
  expect(w).toBeGreaterThanOrEqual(2300)
  expect(h).toBeGreaterThanOrEqual(1300)
})

test('rapid theme changes settle to an intact frame and the saved palette', async ({ page }) => {
  await page.goto('/')
  const toggle = page.locator('.theme')
  await toggle.click()
  await page.waitForTimeout(150)
  await toggle.click()
  await page.waitForTimeout(110)
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await page.waitForTimeout(1380)
  const sample = await page.locator('.valley').evaluate((canvas: HTMLCanvasElement) => {
    const c = canvas.getContext('2d')!
    return [...c.getImageData(Math.round(canvas.width * 0.677), Math.round(canvas.height * 0.49), 1, 1).data]
  })
  expect(sample[2]).toBeGreaterThan(220)
  expect(sample[2]).toBeGreaterThan(sample[0])
  await page.reload()
  await expect(page.locator('.site')).toHaveClass(/night/)
})

test('handheld postal editor keeps the writer’s message and can switch scenes offline', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(pathToFileURL(resolve('dist/River.html')).href + '#/postcard/')
  await expect(page.locator('.card-landscape')).toHaveAttribute('width', '507')
  await page.locator('.climate-row .weather-switch button').last().click()
  await expect(page.locator('#caption')).toHaveValue(/雪/)
  const caption = '等雪停了，在山顶见。'
  await page.locator('#caption').fill(caption)
  await page.locator('.post-day').click()
  await page.locator('.climate-row .weather-switch button').first().click()
  await expect(page.locator('#caption')).toHaveValue(caption)
  await page.locator('.turn-letter').click()
  const body = page.locator('textarea')
  await body.fill('第一行\n河边新开了一家小店。\n我们一起去吧。')
  await page.locator('#addressee').fill('河谷里的人')
  await page.locator('.paper-flip').click()
  await expect(page.locator('#caption')).toHaveValue(caption)
  await page.locator('.turn-letter').click()
  await expect(body).toHaveValue(/第一行\n河边/)
  await expect(page.locator('#addressee')).toHaveValue('河谷里的人')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
  await page.reload()
  await expect(page.locator('#caption')).not.toHaveValue(caption)
})

test('the sky lens animates and the desktop selector moves without per-frame pixel readbacks', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.locator('.lens-image')).toBeVisible()
  const sampled = await page.evaluate(async () => {
    const prototype = CanvasRenderingContext2D.prototype
    const read = prototype.getImageData
    let reads = 0
    prototype.getImageData = function (...args: Parameters<typeof read>) {
      reads++
      return read.apply(this, args)
    }
    try {
      const start = performance.now()
      while (performance.now() - start < 300) {
        await new Promise((r) => requestAnimationFrame(r))
      }
      return reads
    } finally {
      prototype.getImageData = read
    }
  })
  expect(sampled).toBe(0)
  const position = () => page.locator('.nav-cursor').evaluate((el) => el.getBoundingClientRect().x)
  const start = await position()
  await page.locator('.nav a[href="/lab/"]').click()
  await expect.poll(position).toBeGreaterThan(start + 238)
  await expect(page.locator('nav a.chosen')).toHaveText('实验室')
  await expect(page.locator('.lab h1')).toBeInViewport()
})

test('the glass displacement texture follows the real navigation bounds across breakpoints', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const nav = page.locator('nav')
  const supportsMap = await page.evaluate(() => CSS.supports('backdrop-filter', 'url("#river-bend")'))
  for (const width of [1440, 780, 390, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    if (!supportsMap || width <= 760) {
      await expect(nav).not.toHaveClass(/refracting/)
      continue
    }
    await expect(nav).toHaveClass(/refracting/)
    await expect
      .poll(() =>
        nav.evaluate((node) => {
          const image = node.querySelector('feImage')!
          const lens = node.querySelector('.nav-optics')!.getBoundingClientRect()
          return (
            Math.abs(Number(image.getAttribute('width')) - lens.width) < 1 &&
            Math.abs(Number(image.getAttribute('height')) - lens.height) < 1 &&
            image.getAttribute('href')?.startsWith('data:image/png')
          )
        }),
      )
      .toBe(true)
  }
})

test('category filters combine with keywords and both new articles have live experiments', async ({
  page,
}) => {
  await page.goto('/blog/')
  const filters = page.getByRole('group', { name: '博客分类' })
  await filters.getByText('嵌入式').click()
  await expect(page.locator('.post')).toHaveCount(1)
  await filters.getByText('创意编程').click()
  await expect(page.locator('.post')).toHaveCount(3)
  await page.getByRole('searchbox').fill('弧面')
  await expect(page.locator('.post')).toHaveCount(1)
  await page.locator('.post').first().click()
  await expect(page.locator('.lesson-lens canvas')).toBeVisible()
  for (const v of ['0', '61', '100']) {
    await page.locator('#sky-strength').fill(v)
    await expect(page.locator('output')).toHaveText(v + '%')
  }
  await page.locator('.next-article').click()
  await expect(page.locator('.article-head h1')).toHaveText(articles[4].title)
  await page.locator('#sky-strength').fill('32')
  await expect(page.locator('output')).toHaveText('32%')
  await page.locator('.related').click()
  await expect(page).toHaveURL(/\/postcard\/\?sky=snow$/)
  await expect(page.locator('.site')).toHaveAttribute('data-weather', 'snow')
  await expect(page.locator('#postal-title')).toBeInViewport()
})

test('mobile menu and keyboard operation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.site')).toHaveClass(/still/)
  const menu = page.locator('.menu-button')
  await menu.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('navigation')).toBeVisible()
  await expect(page.locator('nav a').first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await menu.click()
  await page.locator('.nav a[href="/projects/"]').click()
  await expect(page.locator('#projects-title')).toBeInViewport()
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  const image = await page.locator('.cover').first().boundingBox()
  expect(image?.width).toBeGreaterThan(330)
  await menu.click()
  await page.locator('.nav a[href="/blog/"]').click()
  await page.locator('.post').last().click()
  await expect(page.locator('.article-head h1')).toBeInViewport()
  await page.getByRole('link', { name: '返回博客' }).click()
  await expect(page.locator('.post')).toHaveCount(articles.length)
})

test('the distributable HTML is self-contained and can open offline', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (r) => {
    if (r.url().startsWith('http')) requests.push(r.url())
  })
  await page.route(/^https?:/, (r) => r.abort())
  const file = pathToFileURL(resolve('dist/River.html')).href
  await page.goto(file)
  await expect(page.locator('h1')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.fonts.check('96px "Jersey 10"'))).toBe(true)
  await page.locator('nav a[href="#/blog/"]').click()
  await page.locator('.post').first().click()
  await expect(page.locator('.article-head h1')).toBeVisible()
  await page.reload()
  await expect(page.locator('.article-head h1')).toBeVisible()
  expect(requests).toEqual([])
})

test('filter, read, share, try each experiment, and return from an article', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          document.documentElement.setAttribute('data-link', text)
        },
      },
    })
  })
  await page.goto('/blog/')
  const search = page.getByRole('searchbox')
  await search.fill('LVGL')
  await expect(page.locator('.post')).toHaveCount(1)
  await search.fill('zzzzzz')
  await expect(page.getByText('没有找到相关文章。')).toBeVisible()
  await page.getByRole('button', { name: '查看全部' }).click()
  await expect(page.locator('.post')).toHaveCount(articles.length)
  await page.locator('.post').first().click()
  const reader = page.locator('.reading')
  await expect(reader).toBeVisible()
  await expect(page).toHaveTitle(articles[0].title + ' · River')
  await page.getByRole('button', { name: '复制链接' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-link', page.url())
  await page.locator('#amplitude').focus()
  await page.keyboard.press('Home')
  await expect(page.locator('output')).toHaveText('0 像素')
  await page.locator('.next-article').click()
  await expect(page).toHaveTitle(articles[1].title + ' · River')
  await page.locator('#segments').fill('36')
  await expect(page.locator('output')).toHaveText('误差 0.00952 mm')
  await page.locator('.next-article').click()
  await page.getByRole('button', { name: '刷新' }).click()
  await expect(page.locator('.stage-body')).toContainText('lv_timer_handler')
  await page.keyboard.press('Escape')

  await expect(reader).toBeVisible()
  await page.goBack()
  await expect(page.locator('h1')).toHaveText(articles[1].title)
  await page.goForward()
  await expect(page.locator('h1')).toHaveText(articles[2].title)
  await page.getByRole('link', { name: '返回博客' }).click()
  await expect(page.locator('.post')).toHaveCount(articles.length)
  await page.goto('/#blog/' + articles[0].slug)
  await expect(page).toHaveURL(/\/blog\/pixel-river\/$/)
  await page.reload()
  await expect(reader).toBeVisible()
  await page.getByText('回到河谷看倒影').click()
  await expect(page.locator('#home h1')).toBeInViewport()
})

async function visit(page: Page, path: string, motion = false) {
  await page.emulateMedia({ reducedMotion: motion ? 'no-preference' : 'reduce' })
  await page.goto(path)
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
  await page.evaluate(() => document.fonts.ready)
}
function nav(page: Page, id: string) {
  return page.locator('nav a[href="/' + folder(id) + '"]')
}

test('each route is an independent pre-rendered document with navigation and metadata', async ({
  request,
  page,
}) => {
  for (const route of routes) {
    const answer = await request.get('/' + folder(route.id))
    expect(answer.status()).toBe(200)
    const doc = await answer.text()
    expect(doc).toContain('<title>' + titleFor(route) + '</title>')
    expect(doc).toContain('name="description" content="' + route.description + '"')
    expect(doc).toContain('data-page="' + route.kind + '"')
    expect(doc.match(/<h1\b/g)).toHaveLength(1)
    expect(doc).not.toContain('data-portable')
    expect(doc).toContain('class="page"')
  }
  await visit(page, '/')
  await expect(page.locator('#blog,#projects,#about,#contact,.postoffice')).toHaveCount(0)
  await expect(page.locator('nav a[aria-current="page"]')).toHaveText('首页')
  await expect(page.locator('.hero-actions .secondary')).toHaveAttribute('href', profile.github)
  await page.locator('.hero-actions .primary').click()
  await expect(page.locator('#projects')).toBeVisible()
  await expect(page.locator('.valley')).toHaveCount(0)
  for (const item of navigation) {
    await nav(page, item.id).click()
    await expect(page.locator('.site')).toHaveAttribute('data-page', item.id)
    await expect(page.locator('nav a[aria-current="page"]')).toHaveText(item.label)
    await expect(page.locator('main h1')).toHaveCount(1)
    await expect(page.locator('main .page')).toHaveCount(1)
    expect(new URL(page.url()).pathname).toBe('/' + folder(item.id))
  }
})

test('about tabs connect to the matching case, printable resume and contact', async ({ page }) => {
  await visit(page, '/about/')
  await page.getByRole('tab', { name: '嵌入式' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('tabpanel')).toContainText('ESP32')
  const link = page.locator('.profile-actions .all-projects')
  await expect(link).toHaveAttribute('href', '/projects/esp32/')
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tabpanel')).toContainText('河谷')
  await expect(link).toHaveAttribute('href', '/projects/valley/')
  await page.keyboard.press('Home')
  await expect(page.getByRole('tabpanel')).toContainText('C#')
  await link.click()
  await expect(page.locator('h1')).toHaveText(projects[1].title)
  await page.goBack()
  await page.locator('.profile-actions .primary').click()
  await expect(page.locator('.resume-contact')).toContainText(profile.githubUser)
  await expect(page.locator('.cv-project')).toHaveCount(3)
  await page.evaluate(() => {
    window.print = () => {
      document.title = 'print requested'
    }
  })
  await page.locator('.print-resume').click()
  await expect(page).toHaveTitle('print requested')
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.site-header')).toBeHidden()
  await expect(page.locator('.print-url').first()).toBeVisible()
  await page.emulateMedia({ media: 'screen' })
  await page.locator('.resume-sheet .related').click()
  await expect(page.locator('#contact .primary')).toHaveAttribute('href', profile.github)
  await expect(page.locator('#contact .secondary')).toHaveAttribute(
    'href',
    profile.email ? 'mailto:' + profile.email : projects[1].url + '/issues',
  )
  await page.locator('.foot a').click()
  await expect(page.locator('.hero')).toBeVisible()
})

test('every project leads to a diagram, article, and its own source when published', async ({ page }) => {
  await visit(page, '/projects/')
  await expect(page.locator('.project')).toHaveCount(projects.length)
  for (const project of projects) {
    const card = page.locator('.project-' + project.key)
    if (project.url) {
      await expect(card.locator('.source-link')).toHaveAttribute('href', project.url)
      await expect(card.locator('.source-link')).toHaveAttribute('target', '_blank')
    }
    await card.locator('.project-main').click()
    await expect(page.locator('h1')).toHaveText(project.title)
    const panel = page.locator('#case-' + project.key)
    await expect(panel.locator('.blueprint svg')).toBeVisible()
    for (const button of await panel.locator('.steps button').all()) {
      await button.click()
      await expect(button).toHaveAttribute('aria-pressed', 'true')
    }
    await panel.locator('.study-link').click()
    await expect(page.locator('.reading')).toBeVisible()
    const trail = page.locator('.trail a')
    await expect(trail).toHaveText(project.title)
    await trail.click()
    await expect(panel.locator('.steps button').last()).toHaveAttribute('aria-pressed', 'true')
    await page.locator('.trail a').click()
    await expect(page.locator('#projects')).toBeVisible()
  }
})

test('the site map searches the body of a post, supports keyboard input and remembers the query', async ({
  page,
}) => {
  await visit(page, '/')
  await page.locator('.map-key').click()
  await expect(page.locator('.map-group a')).toHaveCount(routes.length - 1)
  await expect(page.locator('nav a[aria-current]')).toHaveCount(0)
  const input = page.getByRole('searchbox', { name: '站内搜索' })
  await input.fill('没有这条路')
  await expect(page.locator('.no-results')).toBeVisible()
  await input.press('Escape')
  await expect(page.locator('.map-group')).toHaveCount(4)
  await input.fill('弧面 玻璃')
  await expect(page.locator('.map-group a')).toHaveCount(1)
  await expect(page).toHaveURL(/map\/\?q=/)
  const filtered = page.url()
  await input.press('Enter')
  await expect(page.locator('h1')).toHaveText(articles[3].title)
  await page.locator('.trail a').click()
  await expect(page).toHaveURL(filtered)
  await expect(input).toHaveValue('弧面 玻璃')
  await nav(page, 'projects').click()
  await page.keyboard.press('Control+k')
  await expect(input).toBeFocused()
  await expect(input).toHaveValue('')
  await input.fill('Turbo PMAC')
  await expect(page.locator('.map-group a[href="/projects/pmac/"]')).toBeVisible()
  await page.reload()
  await expect(input).toHaveValue('Turbo PMAC')
})

test('blog category and search survive reload, trail navigation and forward history', async ({ page }) => {
  await visit(page, '/blog/')
  await page.getByRole('button', { name: '创意编程' }).click()
  const input = page.getByRole('searchbox')
  await input.fill('弧面')
  await expect(page).toHaveURL(/&q=/)
  const address = page.url()
  expect(new URL(address).searchParams.get('tag')).toBe('创意编程')
  expect(new URL(address).searchParams.get('q')).toBe('弧面')
  await page.reload()
  await expect(page.locator('.post')).toHaveCount(1)
  await expect(input).toHaveValue('弧面')
  await page.locator('.post').first().click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('h1')).toHaveText(articles[3].title)
  await page.locator('.trail a').click()
  await expect(page).toHaveURL(address)
  await expect(page.locator('.post')).toHaveCount(1)
  await expect(input).toHaveValue('弧面')
  await page.goForward()
  await expect(page.locator('.reading')).toBeVisible()
  await page.goBack()
  await nav(page, 'blog').click()
  await expect(page.locator('.post')).toHaveCount(articles.length)
  await input.fill('LVGL')
  await nav(page, 'blog').click()
  await expect(input).toHaveValue('')
  await expect(page.locator('.post')).toHaveCount(articles.length)
})

test('reading progress, table of contents and return position follow the visible article', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 700 })
  await visit(page, '/blog/')
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
  await expect(page.locator('.post').last()).toBeInViewport()
  const y = await page.evaluate(() => scrollY)
  expect(y).toBeGreaterThan(190)
  await page.locator('.post').last().click()
  const toc = page.locator('#chapters button')
  await expect(toc.first()).toHaveAttribute('aria-current', 'location')
  await toc.last().click()
  await expect(toc.last()).toHaveAttribute('aria-current', 'location')
  await expect(page.locator('.chapter').last()).toBeFocused()
  await expect(page.locator('.chapter').last()).toBeInViewport()
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
  await expect(page.locator('.reading-progress')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
  await page.locator('.to-start').click()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  await page.locator('.trail a').click()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(y)
})

test('fast navigation keeps one header and commits only the last destination', async ({ page }) => {
  await visit(page, '/', true)
  const marker = await page.locator('.site-header').elementHandle()
  const original = await page.evaluate(() => history.length)
  const result = await page.evaluate(() => {
    for (const target of ['contact', 'about', 'blog', 'projects'])
      document.querySelector<HTMLAnchorElement>('nav a[href="/' + target + '/"]')!.click()
    return [...document.querySelectorAll<HTMLCanvasElement>('.crossing')].map((c) => [
      c.hidden,
      c.getAnimations().length,
    ])
  })
  expect(result).toEqual([[false, 1]])
  await expect(page.locator('#projects')).toBeVisible()
  await expect(page.locator('.crossing')).toBeHidden()
  await expect(page.locator('nav .chosen')).toHaveText('项目')
  await expect(page.locator('nav [aria-current]')).toHaveText('项目')
  expect(await marker!.evaluate((el) => el === document.querySelector('.site-header'))).toBe(true)
  expect(await page.evaluate(() => history.length)).toBe(original + 1)
  await page.goBack()
  await expect(page.locator('#home h1')).toBeInViewport()
  await page.goForward()
  await expect(page.locator('#projects h1')).toBeInViewport()
})

test('scroll and escape cancel a pending wave and a destination stays navigable', async ({ page }) => {
  await visit(page, '/blog/', true)
  for (const signal of ['wheel', 'Escape']) {
    await page.evaluate((signal) => {
      document.querySelector<HTMLAnchorElement>('nav a[href="/contact/"]')!.click()
      if (signal === 'wheel') window.dispatchEvent(new WheelEvent('wheel', { deltaY: 54 }))
      else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    }, signal)
    await expect(page.locator('.crossing')).toBeHidden()
    await expect(page.locator('nav .chosen')).toHaveText('博客')
    await expect(page.locator('.site-header')).not.toHaveAttribute('data-travelling')
    await expect(page.locator('html')).not.toHaveAttribute('data-departing')
  }
  await page.locator('.post').first().click()
  await expect(page.locator('.reading')).toBeVisible()
  await page.mouse.wheel(0, 320)
  await expect(page.locator('.crossing')).toBeHidden()
  await page.reload()
  await expect(page.locator('.article-head h1')).toHaveText(articles[0].title)
})

test('keyboard selection, focus and live reduced motion work on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await visit(page, '/', true)
  await page.locator('.menu-button').click()
  await expect(nav(page, 'home')).toBeFocused()
  await page.keyboard.press('End')
  await expect(nav(page, 'contact')).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(nav(page, 'lab')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('.lab h1')).toBeVisible()
  await expect(page.locator('main')).toBeFocused()
  await expect(page.locator('.menu-button')).toHaveAttribute('aria-expanded', 'false')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.site')).toHaveClass(/still/)
  await page.locator('.postal-bench').click()
  await expect(page.locator('.postal-page h1')).toBeVisible()
  await expect(page.locator('.crossing')).toBeHidden()
  expect(
    await page.evaluate(() => document.getAnimations().filter((a) => a.id === 'river-arrival').length),
  ).toBe(0)
})

test('accessible landmarks, controls and contrast on each page and the reverse of the letter', async ({
  page,
}) => {
  test.setTimeout(130000)
  const audit = async (label: string) => {
    const result = await new AxeBuilder({ page }).analyze()
    expect
      .soft(
        result.violations.map((a) => [a.id, a.nodes.slice(0, 5).map((n) => n.target)]),
        label,
      )
      .toEqual([])
  }
  for (const route of routes) {
    await visit(page, '/' + folder(route.id))
    if (route.kind === 'home') await page.locator('.status-bar').click()
    await audit(route.id)
    if (route.kind === 'postcard') {
      await page.locator('.turn-letter').click()
      await audit('back of postcard')
    }
  }
})

test('a continuous stroke is one undo step and the stamp supports keyboard drawing and export', async ({
  page,
}) => {
  await visit(page, '/lab/stamp/')
  await page.getByRole('button', { name: '清空画布' }).click()
  await expect(page.locator('.download-stamp')).toBeDisabled()
  await page.getByRole('button', { name: '薄荷' }).click()
  const grid = page.locator('.pixel-grid')
  const pixels = grid.getByRole('gridcell')
  await expect(pixels).toHaveCount(256)
  const area = (await grid.boundingBox())!
  await page.mouse.move(area.x + area.width / 32, area.y + area.height / 32)
  await page.mouse.down()
  await page.mouse.move(area.x + (area.width * 31) / 32, area.y + (area.height * 31) / 32, { steps: 3 })
  await page.mouse.up()
  const coloured = grid.getByRole('gridcell', { name: /薄荷/ })
  await expect(coloured).toHaveCount(16)
  await page.getByRole('button', { name: '撤销' }).click()
  await expect(coloured).toHaveCount(0)
  await page.getByRole('button', { name: '重做' }).click()
  await expect(coloured).toHaveCount(16)
  await pixels.first().focus()
  await page.keyboard.press('ArrowRight')
  await expect(pixels.nth(1)).toBeFocused()
  await page.keyboard.press('Space')
  await expect(coloured).toHaveCount(17)
  await page.keyboard.press('Control+z')
  await expect(coloured).toHaveCount(16)
  await page.keyboard.press('Control+Shift+z')
  await expect(coloured).toHaveCount(17)
  await page.getByRole('button', { name: '橡皮擦' }).click()
  await pixels.first().click()
  await expect(coloured).toHaveCount(16)
  expect(await exportPng(page, '.download-stamp', 'river-stamp.png')).toEqual([1024, 1024])
})

test('stamping a letter preserves the draft, updates the card pixels and never puts messages into URLs', async ({
  page,
}) => {
  await visit(page, '/lab/')
  await expect(page.locator('.demo-link')).toHaveCount(articles.length)
  await page.locator('.postal-bench').click()
  await page.locator('#caption').fill('有云，也有风。')
  await page.locator('.turn-letter').click()
  await page.locator('textarea').fill('这是一封不公开的信')
  await page.locator('#addressee').fill('山里的朋友')
  const image = () => page.locator('.postal-back').evaluate((el: HTMLCanvasElement) => el.toDataURL())
  await page.evaluate(() => document.fonts.ready)
  const before = await image()
  await page.locator('.mail-actions a').click()
  await page.getByRole('button', { name: '爱心' }).click()
  await page.locator('.stamp-actions a').click()
  await expect(page.locator('.paper-flip')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#addressee')).toHaveValue('山里的朋友')
  await expect(page.locator('textarea')).toHaveValue('这是一封不公开的信')
  const stamp = page.getByRole('button', { name: '恢复默认邮票' })
  await expect(stamp).toBeVisible()
  await expect.poll(async () => (await image()) !== before).toBe(true)
  expect(page.url()).toMatch(/\/postcard\/$/)
  expect(await exportPng(page, '.postal-actions .primary', 'river-letter.png')).toEqual([2200, 1720])
  await stamp.click()
  await expect.poll(async () => (await image()) === before).toBe(true)
  await page.locator('.turn-letter').click()
  await expect(page.locator('#caption')).toHaveValue('有云，也有风。')
  await page.locator('.mail-actions a').click()
  await expect(page.getByRole('button', { name: '爱心' })).toHaveAttribute('aria-pressed', 'true')
})

test('unknown addresses have a recovery path and old bookmarks resolve to the current page', async ({
  page,
  request,
}) => {
  expect((await request.get('/bad/address/')).status()).toBe(404)
  expect((await request.get('/blog?q=one', { maxRedirects: 0 })).headers().location).toBe('/blog/?q=one')
  await visit(page, '/bad/address/')
  await expect(page.locator('.lost h1')).toBeVisible()
  await page.locator('.lost .secondary').click()
  await expect(page.locator('.atlas h1')).toBeVisible()
  for (const legacy of ['projects', 'blog', 'postcard', 'contact', 'blog/arc-to-lines']) {
    await visit(page, '/#' + legacy)
    await expect(page).toHaveURL('http://127.0.0.1:4186/' + legacy + '/')
    await expect(page.locator('main h1')).toHaveCount(1)
  }
  await visit(page, '/404.html')
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex')
  await page.locator('.lost .primary').click()
  await expect(page.locator('#home h1')).toBeVisible()
})

test('the folder distribution follows real local HTML links and restores a usable page on back', async ({
  page,
}) => {
  const root = pathToFileURL(resolve('dist/index.html')).href
  await visit(page, root)
  await page.locator('.hero-actions .primary').click()
  await expect(page).toHaveURL(/\/projects\/index.html$/)
  await page.locator('.project-pmac .project-main').click()
  await expect(page).toHaveURL(/\/projects\/pmac\/index.html$/)
  await page.locator('.study-link').click()
  await expect(page).toHaveURL(/\/blog\/arc-to-lines\/index.html$/)
  await expect(page.locator('.trail a')).toHaveText('运动控制上位机')
  await page.locator('.trail a').click()
  await expect(page.locator('.crossing')).toBeHidden()
  await expect(page.locator('#case-pmac')).toBeVisible()
  await page.locator('.brand').click()
  await expect(page).toHaveURL(root)
})

test('the standalone draft works offline across hash history, filters and the postcard tools', async ({
  page,
}) => {
  await visit(page, pathToFileURL(resolve('dist/River.html')).href + '#/lab/')
  await page.locator('.stamp-bench').click()
  await page.getByRole('button', { name: '山谷' }).click()
  await page.locator('.stamp-actions a').click()
  await expect(page.locator('#addressee')).toBeVisible()
  await expect(page.locator('.mail-actions button')).toBeVisible()
  await page.locator('nav a[href="#/blog/"]').click()
  const input = page.getByRole('searchbox')
  await input.fill('弧面')
  await expect(page.locator('.post')).toHaveCount(1)
  await page.locator('.post').click()
  await expect(page).toHaveURL(/#\/blog\/glass-in-the-sky\/$/)
  await page.goBack()
  await expect(input).toHaveValue('弧面')
  await page.goForward()
  await expect(page.locator('.reading h1')).toHaveText(articles[3].title)
})

test('manual address selection stays available when the clipboard is blocked', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await visit(page, '/projects/pmac/')
  await page.locator('.copy-link').click()
  const field = page.getByRole('textbox', { name: '可复制地址' })
  await expect(field).toHaveValue(page.url())
  await expect(field).toBeFocused()
  await page.getByRole('button', { name: '关闭地址' }).click()
  await expect(field).toBeHidden()
  await nav(page, 'contact').click()
  await page.locator('.copy-link').click()
  await expect(field).toHaveValue(profile.github)
})

test('the pocket table of contents closes after a jump and links to the matching project', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await visit(page, '/blog/arc-to-lines/')
  const toggle = page.locator('.contents-toggle')
  await expect(page.locator('#chapters')).toBeHidden()
  await toggle.click()
  await page.locator('#chapters button').nth(1).click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#chapter-1 h2')).toBeInViewport()
  await page.locator('.project-reference').click()
  await expect(page.locator('#case-pmac')).toBeVisible()
  await page.goBack()
  await expect(page.locator('.project-reference')).toBeInViewport()
})

test('the original filtered list and article offsets survive successive reads and a reload', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 730 })
  await visit(page, '/blog/')
  await page.getByRole('button', { name: '创意编程' }).click()
  await expect(page.locator('.post')).toHaveCount(3)
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
  const picked = page.locator('.post').last()
  await expect(picked).toBeInViewport()
  const from = await page.evaluate(() => scrollY)
  expect(from).toBeGreaterThan(0)
  await picked.click()
  await page.locator('.next-article').click()
  await expect(page.locator('.reading h1')).toHaveText(articles[0].title)
  await page.evaluate(() => scrollTo(0, 590))
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(590)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(590)
  await page.locator('.trail a').click()
  await expect(page.locator('.post')).toHaveCount(3)
  await expect(page.locator('.filters [aria-pressed=true]')).toHaveText('创意编程')
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(from)
  await page.goForward()
  await expect(page.locator('.reading h1')).toHaveText(articles[4].title)
})

test('static pages and their internal links stay readable without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 375, height: 800 },
  })
  try {
    const reader = await context.newPage()
    await reader.goto('/')
    await expect(reader.locator('nav')).toBeInViewport()
    await expect(reader.locator('nav a')).toHaveCount(navigation.length)
    await expect(reader.locator('.hero')).toHaveCSS('background-image', /valley\.png/)
    await reader.locator('nav a').filter({ hasText: '博客' }).click()
    await expect(reader.locator('.post')).toHaveCount(articles.length)
    await reader.locator('.post').first().click()
    await expect(reader.locator('.reading h1')).toHaveText(articles[0].title)
    await expect(reader.locator('.chapter')).toHaveCount(articles[0].sections.length)
    await reader.locator('.project-reference').click()
    await expect(reader.locator('h1')).toHaveText('像素河谷')
    await reader.locator('.trail a').click()
    await expect(reader.locator('.project-main')).toHaveCount(projects.length)
    await reader.locator('.project-pmac .project-main').click()
    await expect(reader.locator('.detail-lead a')).toHaveAttribute('href', projects[1].url)
  } finally {
    await context.close()
  }
})

test('local HTML pages pass a handwritten message and stamp within one tab', async ({ page }) => {
  await visit(page, pathToFileURL(resolve('dist/postcard/index.html')).href)
  await page.locator('#caption').fill('等风来。')
  await page.locator('.turn-letter').click()
  await page.locator('textarea').fill('河边相会')
  await page.locator('.mail-actions a').click()
  await expect(page.locator('.site.still')).toBeVisible()
  await page.getByRole('button', { name: '爱心' }).click()
  await page.locator('.stamp-actions a').click()
  await expect(page.locator('.mail-actions button')).toBeVisible()
  await expect(page.locator('textarea')).toHaveValue('河边相会')
  await page.locator('.turn-letter').click()
  await expect(page.locator('#caption')).toHaveValue('等风来。')
})
