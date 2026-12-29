const githubUser = 'river0722'

export const profile = {
  name: 'River',
  githubUser,
  github: 'https://github.com/' + githubUser,
  email: '',
  bio: '汕头大学智能制造工程专业的学生。我最喜欢的时刻，是屏幕上的一段代码让眼前的机器动起来。',
  location: '汕头',
  university: '汕头大学',
  major: '智能制造工程',
  timeZone: 'Asia/Shanghai',
  intro: '在汕头大学读智能制造，喜欢写代码、玩硬件。',
  compactIntro: '学智能制造，写代码，也玩硬件。',
}
export const navigation = [
  { id: 'home', label: '首页' },
  { id: 'about', label: '关于' },
  { id: 'projects', label: '项目' },
  { id: 'blog', label: '博客' },
  { id: 'lab', label: '实验室' },
  { id: 'contact', label: '联系' },
] as const
export type Anchor = (typeof navigation)[number]['id']

export const interests = [
  {
    label: '运动控制',
    tools: ['C#', 'DXF', 'Turbo PMAC'],
    text: '用 C# 写上位机，把图纸里的圆弧变成运动轨迹。把规划线和反馈线叠在一起，就能看出哪里慢了半拍。',
  },
  {
    label: '嵌入式',
    tools: ['ESP32-S3', 'C', 'LVGL'],
    text: '一块 ESP32-S3、一块圆屏，足够搭一个掌上实验台。最近在看触摸、传感器采样和 LVGL 刷新怎么配合。',
  },
  {
    label: '创意编程',
    tools: ['React', 'Canvas', 'Anime.js'],
    text: '主页里的河谷就是我的像素实验。云、山、水面分开画，再给围巾和草叶同一阵风，画面就有了呼吸。',
  },
] as const

export const pmacUrl = profile.github + '/Operation-and-Control'
export const espUrl = profile.github + '/ESP32-S3-Touch-LCD-1.46-Test'
export const projects = [
  {
    key: 'valley',
    title: '像素河谷',
    url: '',
    description: '把个人网站画成一座会下雨、会落雪的山谷。这里的光、倒影和旅人都由代码逐帧绘制。',
    language: 'TypeScript',
    color: '#ffbe80',
  },
  {
    key: 'pmac',
    title: '运动控制上位机',
    url: pmacUrl,
    description: '从 DXF 导入到轨迹规划，给 Turbo PMAC 做了一套能离线模拟的控制界面。',
    language: 'C#',
    color: '#c19aff',
  },
  {
    key: 'esp32',
    title: 'ESP32-S3 圆屏实验',
    url: espUrl,
    description: '在 1.46 英寸触摸屏上跑 LVGL，测试显示、触控、姿态传感器和音频。',
    language: 'C',
    color: '#6fe1cc',
  },
  {
    key: 'journal',
    title: '2025 Blog',
    url: profile.github + '/2025-blog-public',
    description: 'Fork 自 YYsuni 的开源博客模板，文章和图片都保存在 GitHub 仓库里。',
    language: 'TypeScript',
    color: '#6fb9fe',
  },
] as const
