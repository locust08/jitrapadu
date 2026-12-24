export type ImageValue = { id?: string; src?: string; alt?: string; meta?: { storageKey?: string } } | null | undefined

export const present = (value?: string | null): value is string => typeof value === 'string' && value.trim() !== ''

export const lines = (value: string): string[] => value.split(/\r?\n/)

export function telHref(display: string): string | undefined {
  const text = display.trim()
  if (!/^\+?[0-9 ()-]+$/.test(text) || !/[0-9]/.test(text)) return
  const number = text.replace(/[ ()-]/g, '')
  return `tel:${number.startsWith('0') && !number.startsWith('00') ? '+60' + number.slice(1) : number}`
}

/** Media URL for an image or file field. Never contains a hostname for uploaded media. */
export function imageSrc(value: ImageValue): string | undefined {
  if (!value) return
  if (value.src) return value.src
  const key = value.meta?.storageKey
  return key ? `/_emdash/api/media/file/${key}` : undefined
}

type Added = { createdAt: Date; display_order?: number }

/** The most recently added entries, newest first. Entries added together go by display order, last first. */
export const latest = <T extends Added>(items: T[], count: number): T[] =>
  [...items].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || (b.display_order ?? 0) - (a.display_order ?? 0)).slice(0, count)

type Sortable = { slug: string; publish_date?: string; display_order?: number }

/** Dated stories first, newest first; undated ones after, in their display order. */
export function sortPosts<T extends Sortable>(posts: T[]): T[] {
  const time = (post: T) => post.publish_date ? Date.parse(post.publish_date) : -Infinity
  return [...posts].sort((a, b) => time(a) === time(b) ? (a.display_order ?? 0) - (b.display_order ?? 0) : time(b) > time(a) ? 1 : -1)
}

export const relatedPosts = <T extends Sortable>(posts: T[], slug: string): T[] => sortPosts(posts).filter(post => post.slug !== slug).slice(0, 3)

export const postDateLabel = (post: { publish_date?: string }, undated: string): string => post.publish_date
  ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kuala_Lumpur' }).format(new Date(post.publish_date))
  : undated
