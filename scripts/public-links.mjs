// Only a published origin can supply the absolute URLs in these documents.
export function publicBase(url) {
  if (!url) return undefined
  const base = new URL(url)
  if (
    !['https:', 'http:'].includes(base.protocol) ||
    base.search ||
    base.hash ||
    base.username ||
    base.password
  )
    throw new Error('SITE_URL must be an HTTP(S) site address, optionally including a folder')
  if (!base.pathname.endsWith('/')) base.pathname += '/'
  return base.href
}

export function shareTags(page, base, escape) {
  if (!base) return ''
  const feed = escape(new URL('feed.xml', base).href)
  const canonical = escape(new URL(page.publicPath, base).href)
  const picture = escape(new URL('art/' + page.art + '.png', base).href)
  return [
    '<link rel="alternate" type="application/rss+xml" title="River 的博客" href="' + feed + '">',
    '<link rel="canonical" href="' + canonical + '">',
    '<meta property="og:url" content="' + canonical + '">',
    '<meta property="og:image" content="' + picture + '">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
  ].join('\n')
}

export function subscription(pages, base, escape) {
  const home = pages.find((p) => p.kind === 'blog')
  const channel = escape(new URL(home.publicPath, base).href)
  const feed = escape(new URL('feed.xml', base).href)
  const items = pages
    .filter((p) => p.kind === 'article')
    .map((article) => {
      const address = escape(new URL(article.publicPath, base).href)
      return [
        '    <item>',
        '      <title>' + escape(article.label) + '</title>',
        '      <link>' + address + '</link>',
        '      <guid isPermaLink="true">' + address + '</guid>',
        '      <description>' + escape(article.description) + '</description>',
        '      <category>' + escape(article.category) + '</category>',
        '    </item>',
      ].join('\n')
    })
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>River 的博客</title>',
    '    <link>' + channel + '</link>',
    '    <atom:link href="' + feed + '" rel="self" type="application/rss+xml" />',
    '    <description>' + escape(home.description) + '</description>',
    '    <language>zh-CN</language>',
    ...items,
    '  </channel>',
    '</rss>\n',
  ].join('\n')
}
