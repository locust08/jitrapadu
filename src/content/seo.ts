/** Search-engine facing URLs and documents. Pure functions: every value comes from the caller. */
export const siteName = 'Jitrapadu Engineering'

// Leading slashes collapse too: `//host` in a Location header would leave the site.
export const normalizedPath = (path: string) => path.replace(/^\/+/, '/').replace(/\/+$/, '') || '/'

export const absolute = (origin: string, path: string) => new URL(path, origin).href

export const canonicalUrl = (origin: string, path: string, override?: string | null) =>
  absolute(origin, override || normalizedPath(path))

export const isReviewHost = (hostname: string) =>
  hostname === 'localhost' || hostname === '127.0.0.1' || hostname.endsWith('.sites.locus-t.com') || hostname.endsWith('.workers.dev')

/** JSON for a script element: `<` is escaped so editor text cannot close it. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')

export type Crumb = { name: string; path: string }

export const breadcrumbList = (origin: string, crumbs: Crumb[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, name: crumb.name, item: absolute(origin, crumb.path) })),
})

// The training crawlers in Cloudflare's managed robots.txt. Search crawlers are not among them.
const trainingCrawlers = ['Amazonbot', 'Applebot-Extended', 'Bytespider', 'CCBot', 'ClaudeBot', 'Google-Extended', 'GPTBot', 'meta-externalagent']

/** `custom` is the robots text saved in the CMS, which replaces the default rules. */
export function robotsTxt(origin: string, custom?: string | null, blockTraining = false): string {
  const rules = custom?.trim() || ['User-agent: *', 'Allow: /', 'Allow: /_emdash/api/media/file/', 'Disallow: /_emdash/'].join('\n')
  const all = blockTraining ? [rules, ...trainingCrawlers.map(agent => `User-agent: ${agent}\nDisallow: /`)].join('\n\n') : rules
  return /^sitemap:/im.test(all) ? `${all}\n` : `${all}\n\nSitemap: ${absolute(origin, '/sitemap.xml')}\n`
}

const escapeXml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function sitemapXml(origin: string, entries: { path: string; lastmod?: string }[]): string {
  const urls = new Map<string, string | undefined>()
  for (const { path, lastmod } of entries) urls.set(absolute(origin, path), lastmod ?? urls.get(absolute(origin, path)))
  const body = [...urls].map(([loc, lastmod]) => `  <url><loc>${escapeXml(loc)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`)
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body.join('\n')}\n</urlset>\n`
}

/** Meta description from the first non-empty published text. */
export function summary(...texts: (string | undefined)[]): string | undefined {
  const text = texts.map(value => value?.replace(/\s+/g, ' ').trim()).find(Boolean)
  if (!text || text.length <= 160) return text
  return `${text.slice(0, 160).replace(/\s+\S*$/, '')}…`
}

/** A copy carrying the header: responses from fetch or the cache have locked headers. */
export function withHeader(response: Response, name: string, value: string): Response {
  const copy = new Response(response.body, response)
  copy.headers.set(name, value)
  return copy
}
