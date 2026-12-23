import { readFileSync } from 'node:fs'
import type { SeedModule } from './build-seed.ts'
import { datetime, image, int, list, select, socialFields, str, text, url } from './helpers.ts'
import { media } from './media.ts'

type Source = { slug: string; completedYear?: number; category: string; title: string; excerpt: string; image: string; body: { heading: string; text: string }[] }
const source: Record<'news-events' | 'csr', Source[]> = JSON.parse(readFileSync(new URL('./data/posts.json', import.meta.url), 'utf8'))

export const posts: SeedModule = {
  collection: {
    slug: 'posts',
    label: 'Blog and CSR stories',
    labelSingular: 'Story',
    urlPattern: '/news-events/{slug}',
    supports: ['drafts', 'revisions', 'preview', 'seo'],
    fields: [
      { slug: 'title', label: 'Title', type: 'string', required: true },
      { ...select('kind', ['blog', 'csr'], 'Section'), required: true },
      select('category', ['Article', 'News', 'Events'], 'Blog category (blog stories only)'),
      select('csr_category', ['Education', 'Community', 'Environment'], 'CSR category (CSR stories only)'),
      { slug: 'sample_content', label: 'Sample story (shows the draft and review wording)', type: 'boolean' },
      text('excerpt'),
      image('image'),
      list('body', [str('heading'), text('text')], { label: 'Sections' }),
      list('sources', [str('title'), url('url', 'Web address')]),
      ...socialFields,
      datetime('publish_date', 'Date shown on the story (optional)'),
      int('year', 'CSR year (optional)'),
      { slug: 'display_order', label: 'Display order (undated stories)', type: 'integer', indexed: true },
    ],
  },
  entries: ([['blog', source['news-events']], ['csr', source.csr]] as const).flatMap(([kind, items]) => items.map((post, index) => ({
    id: `post-${post.slug}`,
    slug: post.slug,
    status: 'published' as const,
    data: {
      title: post.title,
      kind,
      ...(kind === 'csr' ? { csr_category: post.category } : { category: post.category }),
      sample_content: true,
      excerpt: post.excerpt,
      image: media(post.image.slice(1), 'Illustration accompanying this draft story'),
      body: post.body,
      ...(post.completedYear ? { year: post.completedYear } : {}),
      display_order: (index + 1) * 10,
    },
  }))),
}
