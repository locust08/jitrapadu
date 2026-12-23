import { present } from './rules.ts'
import type { CsrData, Post } from './types'

const year = (post: Post, data: CsrData) => post.year && present(data.year_label)
  ? (post.sample_content ? `${data.year_label}: ${post.year}` : String(post.year))
  : ''

/** "Illustrative year: 2026 · Proposed initiative" on a sample story, "2026" on a real one. */
export function csrCardLabel(post: Post, data: CsrData): string {
  return [year(post, data), post.sample_content ? data.initiative_label ?? '' : ''].filter(Boolean).join(' · ')
}

export function csrArticleLabel(post: Post, data: CsrData): string {
  return [post.sample_content ? data.article_label ?? '' : '', year(post, data)].filter(Boolean).join(' · ')
}
