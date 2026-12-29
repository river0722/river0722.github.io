# 开发与维护

[返回项目首页](../README.md)

## 页面与数据

网站和便携版共用 [页面注册表](../src/routes.ts)。网站使用独立目录地址，便携版在同一份文件里切换视图。以运动控制项目为例，网站路径为 `/projects/pmac/`，本地多文件路径为 `dist/projects/pmac/index.html`，便携版路径为 `River.html#/projects/pmac/`。已有的 `#blog/pixel-river` 等书签仍能进入对应页面。公开分享请使用部署后的链接，本地文件地址仅适合本机访问。

首屏联网指示来自浏览器的 `navigator.onLine`，表示本机网络状态。日期和时间按 `Asia/Shanghai` 显示。天气是本地场景特效，网站不读取设备位置。

日夜偏好保存在当前浏览器。搜索和分类会出现在网址中，阅读位置随浏览器历史保留。网站与便携版的题字、留言和图案仅保存在当前页面内存里，刷新前请保存成品。直接打开多个本地 HTML 文件时，会借助当前标签页的会话存储衔接编辑内容。邮局不上传信息或寄送邮件。站点没有接入访客追踪、远程表单或第三方字体请求。

## 修改内容

| 内容 | 文件 |
| --- | --- |
| 昵称、公开邮箱、城市、简介、兴趣、仓库 | [profile.ts](../src/content/profile.ts) |
| 项目方法、验证步骤、关联文章 | [projects.ts](../src/content/projects.ts) · [CaseStudy.tsx](../src/components/CaseStudy.tsx) |
| 文章、标题、顺序、关键词、关联项目 | [articles.ts](../src/content/articles.ts) · [Blog.tsx](../src/components/Blog.tsx) |
| 简历与项目亮点 | [Resume.tsx](../src/components/Resume.tsx) |
| 邮票、明信片与导出 | [stamps.ts](../src/content/stamps.ts) · [Lab.tsx](../src/components/Lab.tsx) · [PostOffice.tsx](../src/components/PostOffice.tsx) · [postcard.ts](../src/scene/postcard.ts) |
| 河谷、人物、天气、工作台和封面 | [场景绘制代码](../src/scene) |
| 各页地标、配色、昼夜与动态细节 | [atlas.ts](../src/scene/places/atlas.ts) · [landmark.ts](../src/scene/places/landmark.ts) · [panorama.ts](../src/scene/places/panorama.ts) · [Vista.tsx](../src/components/Vista.tsx) |
| 路线、地图与站点按钮 | [chart.ts](../src/scene/places/chart.ts) · [TrailMap.tsx](../src/components/TrailMap.tsx) |
| 导航、折射、历史与切换 | [Header.tsx](../src/components/Header.tsx) · [NavGlass.tsx](../src/components/NavGlass.tsx) · [useNavigation.ts](../src/useNavigation.ts) · [crossing.ts](../src/scene/crossing.ts) · [arrivals.ts](../src/arrivals.ts) |
| 页面样式和手机适配 | [style.css](../src/style.css) · [glass.css](../src/glass.css) · [journal.css](../src/journal.css) · [pages.css](../src/pages.css) · [lab.css](../src/lab.css) · [journey.css](../src/journey.css) |

个人资料依据 [公开 GitHub 主页](https://github.com/river0722) 整理。三个公开仓库是 [Operation-and-Control](https://github.com/river0722/Operation-and-Control)、[ESP32-S3-Touch-LCD-1.46-Test](https://github.com/river0722/ESP32-S3-Touch-LCD-1.46-Test) 和 [2025-blog-public](https://github.com/river0722/2025-blog-public)。第三个仓库是从 YYsuni 的开源模板 Fork 而来。像素河谷展示本站的实现。

简介、简历、项目说明与博客是本次制作的文稿。发布前请按实际经历核对，项目图解使用示例数据。设置 `profile.email` 后，联系页的第二个按钮会改为写邮件，简历也会显示邮箱。

### 增加一篇文章

把文章放入 `articles` 数组，使用唯一且稳定的英文短名作为 `slug`。构建后会自动加入文章列表、搜索索引和站点地图。互动实验与关联项目均可省略。标题可以像下文一样直接写，也可以用 `...heading('工作台上的', '第一盏灯')` 替换标题行，使小屏幕在两个词组之间换行。

```ts
{
  slug: 'first-note',
  tag: '随笔',
  title: '工作台上的第一盏灯',
  summary: '记录第一次把灯接亮的下午。',
  opening: '把电源接好之后，我先关掉了桌灯。',
  sections: [
    { title: '第一次点亮', body: ['这里写第一段。', '这里写下一段。'] },
  ],
}
```

### 给新页面绘制地标

新增文章和项目会先沿用帆船或瀑布。为它分配新场景时，在 [atlas.ts](../src/scene/places/atlas.ts) 的 `places` 中用完整路由名登记地标、天空配色、随机种子、光源横坐标、主体横坐标与山势。横坐标按画面宽度的比例填写。

在 [landmark.ts](../src/scene/places/landmark.ts) 里分派地标。静态物件预先画好，绘制函数只需返回每帧会改变的部分，例如列车位置或水车角度。修改后执行 `npm run art`，同步更新分享卡片和关闭脚本时显示的风景。测试会检查每个已发布的内页是否有单独的地标与画面。

## 开发与发布

使用 Node.js 22.12 或更高版本和 npm。修改源码后重新构建，预览服务器的实际地址见终端输出。

```sh
npm ci
npm run dev
```

```sh
npm run build
npm run preview
```

上线时，将完整的 `dist` 目录内容放入静态站点根目录。配置托管服务按目录读取 `index.html`，缺失路径返回 `404.html` 和 HTTP 404 状态。若只想部署正式站点，可省略 `River.html`。当前版本尚未公开发布。

确定域名后，可把正式地址传入构建命令。下方域名仅作示例，支持站点子目录。

```sh
SITE_URL=https://example.com/river/ npm run build
```

指定地址后，构建会写入标准页面地址、分享封面、RSS 自动发现标签，并生成 `sitemap.xml` 和 `feed.xml`。博客页会出现订阅入口。没有域名时这些公开地址保持关闭，站内地图和搜索仍可使用。静态分享图来自真实画布，修改插画后可用 `npm run art` 重新生成，需要可用的 Chromium 或 Google Chrome 浏览器。

## 运行与验证

[构建脚本](../scripts/build-pages.mjs) 为每个地址生成可单独阅读的 HTML，脚本与样式按内容散列命名，首次打开后可由浏览器缓存。关闭 JavaScript 时仍能通过链接阅读文章和案例。动画、图解调节、搜索和编辑器依赖 JavaScript。

网站与便携版在站内切页时保留液态玻璃导航栏，只挂载当前页。直接从磁盘打开多个 HTML 时，浏览器会在链接间重新载入文档。想看完整的连续转场，建议打开 `dist/River.html` 或用本地服务器预览。

跨板块时，远山、河岸、松林与纸飞机按不同速度横移。进入文章或案例时，镜头拉近。连续点按时优先展示最后选择的目的地。切换期间可以操作导航和已经出现的内容。浏览器后退会恢复原先位置，键盘导航会跟随焦点。

风景按原生像素绘制。主页空闲时先准备主要目的地，鼠标停留或键盘聚焦会提高对应页面的绘制优先级。内页的地形缓存最多保留六处。动态画布按时间更新，移出视野或切换标签页后暂停。转场交给浏览器的 Web Animations API，分层移动和淡出。关闭动效时立即切换页面，保留日夜变化、互动和绘画反馈。

```sh
npm test
npx playwright install chromium webkit firefox
npm run test:cross
```

测试使用本机 4186 端口，运行结束后自动关闭测试服务器。macOS 安装了 Google Chrome 时会优先使用它，其他环境可先执行浏览器安装命令。可用 `FIREFOX_EXECUTABLE` 指向独立的 Playwright Firefox 测试程序。macOS 27 的测试采用隔离配置，参见 [相关记录](https://github.com/microsoft/playwright/issues/42768)。

[网站测试](../tests/portfolio.spec.ts) 和[场景测试](../tests/journey.spec.ts) 在 Chromium、WebKit 和 Firefox 各运行 39 项，共 117 项。覆盖静态页面、链接与旧书签、快速连点、滚动恢复、搜索、键盘与减少动态效果、离线浏览、图解、邮票、明信片、PNG 导出和各页无障碍扫描。还检查各页地标、离屏暂停、前进后退、地图站点间距与画架同步。

### 切页测速

```sh
npm run bench
npm run bench -- --mobile
npm run bench -- --cpu=3
npm run bench -- --tour
npm run bench -- --tour --mobile --json
npm run bench -- --tour --cold
```

[测速脚本](../tests/navigation-bench.mjs) 启动构建版，模拟点击站内链接。内容切换记录从点击到网址、目标页标题和页面标识都已更新的时间。镜头结束记录到转场图层隐藏的时间。此时个别文字或卡片可能还在入场。帧间隔采用相邻 `requestAnimationFrame` 回调的实际时间差。视频按固定时间步长录制，未用于性能统计。

默认预热首页，桌面每轮 9 次，手机每轮 7 次，手机先展开菜单再开始计时。`--tour` 从首页出发，经过全部 18 个内页再返回首页。`--cold` 省略预热等待。`--json` 额外输出浏览器版本、计时前后帧间隔与逐次数据。

下表汇总了本机 Chrome 159 的连续复测结果。每次计时前后的帧间隔中位数均在 16.6 至 16.7 毫秒之间。桌面为 1440 × 900，手机模拟为 390 × 844。主导航合并三轮，全站每种条件各跑一轮。下表时间单位为毫秒。

| 路线及环境 | 切换次数 | 内容切换中位数 | 镜头结束中位数 | 最长帧间隔 | 帧间隔 ≥ 50 毫秒的次数 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 主导航 · 桌面 | 27 | 150 | 483 | 25 | 0 |
| 主导航 · 手机模拟 | 21 | 151 | 484 | 21 | 0 |
| 主导航 · 桌面 · CPU 降速三倍 | 27 | 168 | 513 | 53 | 2 |
| 全站 · 桌面 | 19 | 136 | 418 | 32 | 0 |
| 全站 · 手机模拟 | 19 | 135 | 417 | 28 | 0 |
| 全站 · 桌面 · CPU 降速三倍 | 19 | 151 | 447 | 46 | 0 |
| 全站 · 桌面 · 无额外预热 | 19 | 135 | 417 | 22 | 0 |

上版在相同条件下各跑一轮，主导航的桌面、手机、三倍 CPU 降速内容切换中位数依次为 189、190、220 毫秒。新镜头留了更多时间让近处的松林和纸飞机飞出视野，页面可在此之前操作。记录通过脚本触发链接，衡量 DOM 就位与帧调度，无法代替真实设备的触控和屏幕显示测试。

### 交付前复查

微调窄屏标题与明信片排版后，又用构建版跑了一次全站路线。按桌面、手机模拟、桌面 CPU 降速三倍的顺序，内容切换中位数分别为 138、135、154 毫秒，最长帧间隔分别为 30、27、48 毫秒。

- 在 Chromium、WebKit、Firefox 各检查 19 页和 47 组屏幕尺寸，覆盖窄屏、横屏和平板。检查正文与控件是否超出视口，单独区分按钮光晕和明信片周围的装饰星。
- 连续访问 5 轮，每轮走完 19 个页面，逐轮切换视口与昼夜。记录到 95 次切换，全部返回首页，浏览器未报告页面错误，首轮和末轮结束时监听数量相同。
- 用断网浏览器从便携版走完同一条路线。另在隔离目录安装依赖，构建文件与交付版一致。用示例域名检查了子目录导航、分享图、RSS 和 404 返回路径。

## 动画与参考

- [Anime.js](https://animejs.com/) 驱动首屏逐字入场动画。
- [React Bits Magnet](https://reactbits.dev/animations/magnet) 的弹簧磁吸效果适配为首屏双按钮。相关授权在 [REACT-BITS-LICENSE.md](../REACT-BITS-LICENSE.md)。
- [Aceternity UI Tabs](https://ui.aceternity.com/components/tabs) 和 [3D Card](https://ui.aceternity.com/components/3d-card-effect) 启发了兴趣切换和项目卡片的交互。
- [Uiverse](https://uiverse.io/) 用于参考按钮按压反馈，[Showreel](https://showreel.design/) 用于参考动态作品陈列，[MotionSites](https://motionsites.ai/templates/portfolio) 用于参考全屏作品集的场景节奏。
- 河谷、地标、角色、工作台和项目封面采用原生 Canvas 2D 与 SVG 绘制。首页切换日夜时，光圈会从天空散开。各板块分别使用工作台滑入、卡片展开、文章依次出现和明信片飞入等动画。主要场景在离开视野后停止逐帧绘制。页面尊重系统的“减少动态效果”偏好。

开发依赖与运行依赖固定在 package-lock.json 中。构建时由 [vite.config.ts](../vite.config.ts) 把运行库、字体和组件的许可信息嵌入单文件网页。
