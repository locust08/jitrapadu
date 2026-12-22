import type { APIRoute } from 'astro'
import { getEmDashEntry } from 'emdash'
import { blogCategories, postHref } from '../content/blog'
import { solutionLabels } from '../content/portfolio'
import { getPosts, getProjects, ContentError } from '../content/read'
import { sitemapXml } from '../content/seo'

const pages = {
  home: '/', about: '/about-us', factory: '/our-factory',
  solution_tower: '/solutions/telecom-tower-monopole', solution_rds: '/solutions/rapid-deployment-system', solution_smart: '/solutions/smart-pole-lamp-pole',
  portfolio: '/portfolio', blog: '/blog', csr: '/csr', resources: '/resources', contact: '/contact-us',
  privacy_policy: '/privacy-policy', terms_and_conditions: '/terms-and-conditions', disclaimer: '/disclaimer',
}

type Indexed = { updatedAt?: Date | string; seo?: { noIndex?: boolean; canonical?: string | null } }
/** A page that opts out of indexing, or names another page as canonical, is not listed. */
const listed = (path: string, data: Indexed) => data.seo?.noIndex || data.seo?.canonical
  ? []
  : [{ path, lastmod: data.updatedAt ? new Date(data.updatedAt).toISOString() : undefined }]

export const GET: APIRoute = async ({ url }) => {
  const fixed = await Promise.all(Object.entries(pages).map(async ([key, path]) => {
    const { entry, error } = await getEmDashEntry(`page_${key}`, 'main')
    if (error) throw new ContentError(`Could not read page_${key}`)
    return entry ? listed(path, entry.data as Indexed) : []
  }))
  const [blog, csr, projects] = await Promise.all([getPosts('blog'), getPosts('csr'), getProjects()])
  const categories = [
    ...Object.keys(solutionLabels).filter(solution => projects.some(project => project.solution === solution)).map(solution => ({ path: `/portfolio/${solution}` })),
    ...blogCategories.filter(category => blog.some(post => post.category === category.label)).map(category => ({ path: `/blog/${category.slug}` })),
  ]
  const posts = [...blog, ...csr].flatMap(post => listed(postHref(post), post as Indexed))
  const origin = new URL(process.env.EMDASH_SITE_URL || url.origin).origin
  return new Response(sitemapXml(origin, [...fixed.flat(), ...categories, ...posts]), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
