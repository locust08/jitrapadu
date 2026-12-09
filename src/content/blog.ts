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
