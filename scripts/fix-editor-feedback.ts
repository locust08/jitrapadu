// One-time changes to a database that was live before these fixes. Run after scripts/sync-fields.ts --apply.
//   node --import tsx scripts/fix-editor-feedback.ts --url https://<site>           lists the changes
//   node --import tsx scripts/fix-editor-feedback.ts --url https://<site> --apply   makes them
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

type Request = (method: string, path: string, body?: unknown) => Promise<unknown>
type Story = { id: string; slug: string; status: string; data: Record<string, unknown>; liveRevisionId?: string | null; draftRevisionId?: string | null }

const blog = ['Article', 'News', 'Events']
const csr = ['Education', 'Community', 'Environment']

export async function migrate(request: Request, apply: boolean): Promise<string[]> {
  const report: string[] = []
  const source: Record<string, { slug: string }[]> = JSON.parse(readFileSync(new URL('./seed/data/posts.json', import.meta.url), 'utf8'))
  const samples = new Set(Object.values(source).flat().map(post => post.slug))

  const posts = await request('GET', '/content/posts?limit=100') as { items: Story[]; nextCursor?: string }
  if (posts.nextCursor) throw new Error('More than 100 stories: this script does not page through them')
  let oldValuesLeft = false
  for (const post of posts.items) {
    const data: Record<string, unknown> = {}
    if (samples.has(post.slug) && !post.data.sample_content) data.sample_content = true
    const category = post.data.category as string | undefined
    if (post.data.kind === 'csr' && category && csr.includes(category)) Object.assign(data, { csr_category: category, category: null })
    if (!Object.keys(data).length) continue
    if (post.draftRevisionId && post.draftRevisionId !== post.liveRevisionId) {
      report.push(`skipped ${post.slug}: it has an unpublished draft`)
      oldValuesLeft ||= 'category' in data
      continue
    }
    report.push(`story ${post.slug}: ${Object.keys(data).join(', ')}`)
    if (!apply) continue
    await request('PUT', `/content/posts/${post.id}`, { data })
    if (post.status === 'published') await request('POST', `/content/posts/${post.id}/publish`, {})
  }

  const { item } = await request('GET', '/schema/collections/posts?includeFields=true') as { item: { fields: { slug: string; validation?: { options?: string[] } }[] } }
  const options = item.fields.find(field => field.slug === 'category')?.validation?.options ?? []
  if (!oldValuesLeft && options.some(option => csr.includes(option))) {
    report.push('dropdown "category": keep only the blog categories')
    if (apply) await request('PUT', '/schema/collections/posts/fields/category', { label: 'Blog category (blog stories only)', validation: { options: blog } })
  }

  // EmDash's starter "Pages" type: the site has no address for its entries.
  const collections = await request('GET', '/schema/collections') as { items: { slug: string }[] }
  if (collections.items.some(collection => collection.slug === 'pages')) {
    const held = await Promise.all(['/content/pages?limit=1', '/content/pages/trash?limit=1'].map(async url => (await request('GET', url) as { items: unknown[] }).items.length))
    if (held.some(Boolean)) report.push('kept the "pages" type: it is not empty')
    else {
      report.push('delete the empty "pages" type')
      if (apply) await request('DELETE', '/schema/collections/pages')
    }
  }
  return report
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const url = process.argv[process.argv.indexOf('--url') + 1]
  if (!process.argv.includes('--url') || !url) throw new Error('Pass --url https://<site>')
  const apply = process.argv.includes('--apply')
  const { createClientFromArgs } = await import('../node_modules/emdash/src/cli/client-factory.ts')
  const client = createClientFromArgs({ url } as never) as unknown as { request: Request }
  const report = await migrate(client.request.bind(client), apply)
  console.log(report.length ? `${apply ? 'Done' : 'Would do'}:\n  ${report.join('\n  ')}` : 'Nothing to do.')
}
