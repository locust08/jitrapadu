import { getEmDashCollection, getEmDashEntry, getMenu } from 'emdash'
import { getDb } from 'emdash/runtime'
import { sortPosts } from './rules'
import type { NavItem, PageData, PageKey, Partner, Post, PostKind, Project, SiteData, SolutionSlug } from './types'

export class ContentError extends Error {}

/** A fixed page's entry: "main", or the oldest one if an editor changed that slug. */
export async function pageEntry(collection: string) {
  const main = await getEmDashEntry(collection, 'main')
  if (main.entry || main.error) return main
  const { entries, error } = await getEmDashCollection(collection, { orderBy: { created_at: 'asc' }, limit: 1 })
  return error || !entries.length ? { ...main, error } : getEmDashEntry(collection, entries[0].id)
}

/** The single published entry of a fixed page. There is deliberately no fallback copy. */
export async function getPage<K extends PageKey>(key: K): Promise<PageData[K]> {
  const collection = `page_${key}`
  const { entry, error } = await pageEntry(collection)
  if (error || !entry) {
    console.error(`Content read failed for ${collection}:`, error?.message ?? 'no published entry')
    throw new ContentError(`Missing content: ${collection}`)
  }
  return entry.data as unknown as PageData[K]
}

export async function getSite(): Promise<SiteData> {
  const [fields, header, footer] = await Promise.all([getPage('site'), getMenu('header'), getMenu('footer')])
  return { ...fields, header: (header?.items ?? []) as NavItem[], footer: (footer?.items ?? []) as NavItem[] }
}

/** Every published entry of a collection, following EmDash's pagination. */
export async function readAll<T>(collection: string, orderBy: Record<string, 'asc' | 'desc'>): Promise<(T & { slug: string })[]> {
  const all: (T & { slug: string })[] = []
  let cursor: string | undefined
  do {
    const result = await getEmDashCollection(collection, { orderBy, limit: 100, cursor })
    if (result.error) {
      console.error(`Content read failed for ${collection}:`, result.error.message)
      throw new ContentError(`Could not read ${collection}`)
    }
    all.push(...result.entries.map(entry => ({ ...(entry.data as unknown as T), slug: entry.id })))
    cursor = result.nextCursor
  } while (cursor)
  return all
}

export const getPartners = () => readAll<Partner>('partners', { display_order: 'asc' })

export async function getProjects(solution?: SolutionSlug): Promise<Project[]> {
  const projects = await readAll<Project>('projects', { display_order: 'asc' })
  return solution ? projects.filter(project => project.solution === solution) : projects
}

export async function getPosts(kind: PostKind): Promise<Post[]> {
  const posts = await readAll<Post>('posts', { display_order: 'asc' })
  return sortPosts(posts.filter(post => post.kind === kind))
}

/** One story, or null when it is missing or unpublished. Previews of drafts come through here. */
export async function getPost(slug: string): Promise<Post | null> {
  const { entry, error } = await getEmDashEntry('posts', slug)
  if (error) {
    console.error(`Content read failed for posts/${slug}:`, error.message)
    throw new ContentError(`Could not read story ${slug}`)
  }
  return entry ? { ...(entry.data as unknown as Post), slug } : null
}

/**
 * The story a renamed one became. EmDash records a slug change under the collection's
 * /news-events/ address, so CSR stories need this lookup to keep their /csr/ address working.
 */
export async function renamedPost(slug: string): Promise<Post | null> {
  const db = await getDb()
  const rule = await db.selectFrom('_emdash_redirects').select('destination')
    .where('source', '=', `/news-events/${slug}`).where('enabled', '=', 1).executeTakeFirst()
  const next = rule?.destination.match(/^\/news-events\/([^/]+)$/)?.[1]
  return next ? getPost(next) : null
}
