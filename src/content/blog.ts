import { present } from './rules.ts'

export const blogCategories = [
  { slug: 'articles', label: 'Article' },
  { slug: 'news', label: 'News' },
  { slug: 'events', label: 'Events' },
] as const

export type BlogCategory = (typeof blogCategories)[number]['label']

export function blogCategoryHref(category?: string | null): string {
  const item = blogCategories.find(item => item.label === category)
  return item ? `/blog/${item.slug}` : '/blog'
}

export const postHref = (post: { kind: string; slug: string }) => `/${post.kind === 'csr' ? 'csr' : 'news-events'}/${post.slug}`

/** A story's category under the name editors gave it on the Blog or CSR page. */
export function categoryName(post: { kind: string; category?: string | null; csr_category?: string | null }, names: object): string | undefined {
  // CSR stories saved before the split still hold theirs in `category`.
  const value = (post.kind === 'csr' && post.csr_category) || post.category
  if (!present(value)) return undefined
  const name = (names as Record<string, unknown>)[`name_${value.toLowerCase()}`]
  return typeof name === 'string' && present(name) ? name : value
}
