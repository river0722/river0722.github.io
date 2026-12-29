# River · 像素河谷

用 React、TypeScript 和 Canvas 2D 构建的个人网站。19 个独立页面沿河谷展开，包含项目案例、技术博客、交互实验和像素邮局。场景由代码绘制，支持昼夜、天气和减少动态效果。

![像素河谷的 19 个页面与 404 路牌](preview/river-atlas.png)

## 本地运行

推荐使用 Node.js 24 和 npm。在仓库根目录执行以下命令，打开终端显示的本地地址。

```sh
npm ci
npm run dev
```

## 访问路径

| 主入口 | 可以做什么 | 相关页面 |
| --- | --- | --- |
| 首页 `/` | 点击玻璃状态栏切换日期与汕头时间，改变天气、暂停动画、全屏欣赏风景、保存壁纸 | 河谷地图 `/map/` |
| 关于 `/about/` | 切换运动控制、嵌入式和创意编程，工作台与关联项目同步变化。简历页支持打印或保存 PDF | 个人简历 `/resume/` |
| 项目 `/projects/` | 打开 4 个独立案例，逐步观察图解，跳转到配套文章。三个已有仓库可以直接访问源码 | 运动控制上位机 `/projects/pmac/` · 圆屏实验 `/projects/esp32/` |
| 博客 `/blog/` | 按分类和正文筛选文章，调节交互图解，使用目录和阅读进度，查看关联项目或下一篇 | 像素河 `/blog/pixel-river/` · 雪山缆车 `/blog/falling-snow/` |
| 实验室 `/lab/` | 在 16 × 16 的画板上设计邮票，送到河谷邮局。也可以直接试用 5 个文章实验 | 画板 `/lab/stamp/` · 河谷邮局 `/postcard/` |
| 联系 `/contact/` | 打开公开 GitHub 主页、复制地址、查看简历或为上位机项目反馈问题 | [GitHub](https://github.com/river0722) |

- 从首页底部或内页右上角打开河谷地图。沿河有六个可点的地标，窄屏上会变成折返路线。按 `⌘ K` 或 `Ctrl K` 即可搜索，多个关键词用空格隔开，回车打开首个结果。
- 导航支持方向键、Home、End 和回车。选择新页面时，玻璃光斑跟随目标，纸飞机带着视线穿过松林。滚动、点按空白处或按 Esc 都可中断转场。手机菜单也支持键盘操作。启用系统减少动态效果后，切页即时完成。
- 点击河面会出现涟漪，点击旅行者和猫会出现爱心。手动开启环境音后，浏览器合成风声、水声、鸟鸣和雨点。页面刷新后默认静音。
- 河谷邮局支持翻面、编辑题字、收信人和多行留言。邮票支持键盘绘制、撤销和重做，能保存为 1024 × 1024 的透明 PNG。明信片的正面与背面可分别导出为 2200 × 1720 的 PNG。

## 构建与部署

```sh
npm run build
npm run preview
```

将生成的 `dist/` 内容部署到静态托管服务，配置目录首页和 `404.html`。双击 `dist/River.html` 可离线打开单文件版。部署到子目录时可通过 `SITE_URL` 指定完整站点地址，生成分享链接、站点地图与 RSS。

[Pages 工作流](.github/workflows/pages.yml) 在推送到 `main` 时自动部署，也可以从 Actions 手动运行。仓库的 Settings → Pages → Source 应设为 GitHub Actions。工作流读取站点地址并自动生成分享链接、RSS 和站点地图。

## 测试

```sh
npm run format:check
npx playwright install chromium
npm test
```

[GitHub Actions](.github/workflows/ci.yml) 在主分支推送和拉取请求时运行格式检查、构建与 Chromium 测试。

## 项目结构

| 目录 | 用途 |
| --- | --- |
| [src/content](src/content) | 个人资料、项目、文章与邮票模板 |
| [src/components](src/components) | 页面、导航和交互组件 |
| [src/scene](src/scene) | 像素地标、天气与页面转场 |
| [public/art](public/art) | 分享图和无脚本页面的静态插画 |
| [scripts](scripts) | 生成静态页面与图片 |
| [tests](tests) | 浏览器测试与切页性能测量 |

## 维护与授权

发布前请核对 [个人资料](src/content/profile.ts)、简历和文章内容。修改插画后执行 `npm run art` 更新静态资源。

[开发与部署手册](docs/development.md) · [产品设计与上线清单](docs/product.md) · [第三方组件许可](REACT-BITS-LICENSE.md)

React Bits 许可仅适用于对应组件。项目整体尚未指定开源许可证。
