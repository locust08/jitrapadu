import { present } from './rules'
import type { CsrData, Post } from './types'

/** "Illustrative year: 2026 · Proposed initiative", built from the editable wording. */
export function csrCardLabel(post: Post, data: CsrData): string {
  return [post.year && present(data.year_label) ? `${data.year_label}: ${post.year}` : '', data.initiative_label ?? ''].filter(Boolean).join(' · ')
}

export function csrArticleLabel(post: Post, data: CsrData): string {
  return [data.article_label ?? '', post.year && present(data.year_label) ? `${data.year_label}: ${post.year}` : ''].filter(Boolean).join(' · ')
}
