import { getEmDashEntry, getMenu } from 'emdash'
import type { NavItem, PageData, PageKey, SiteData } from './types'

export class ContentError extends Error {}

/** The single published entry of a fixed page. There is deliberately no fallback copy. */
export async function getPage<K extends PageKey>(key: K): Promise<PageData[K]> {
  const collection = `page_${key}`
  const { entry, error } = await getEmDashEntry(collection, 'main')
  if (error || !entry) {
    console.error(`Content read failed for ${collection}:`, error?.message ?? 'entry "main" is not published')
    throw new ContentError(`Missing content: ${collection}`)
  }
  return entry.data as unknown as PageData[K]
}

export async function getSite(): Promise<SiteData> {
  const [fields, header, footer] = await Promise.all([getPage('site'), getMenu('header'), getMenu('footer')])
  return { ...fields, header: (header?.items ?? []) as NavItem[], footer: (footer?.items ?? []) as NavItem[] }
}
