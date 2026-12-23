import assert from 'node:assert/strict'
import test from 'node:test'
import { categoryName } from '../../src/content/blog.ts'
import { csrArticleLabel, csrCardLabel } from '../../src/content/csr.ts'
import { migrate } from '../../scripts/fix-editor-feedback.ts'

test('a category shows the name the editor gave it, else its own', () => {
  assert.equal(categoryName({ kind: 'blog', category: 'News' }, { name_news: 'Company news' }), 'Company news')
  assert.equal(categoryName({ kind: 'blog', category: 'News' }, { name_news: ' ' }), 'News')
  assert.equal(categoryName({ kind: 'csr', csr_category: 'Community' }, { name_community: 'Local' }), 'Local')
  assert.equal(categoryName({ kind: 'csr', category: 'Education' }, {}), 'Education')
  assert.equal(categoryName({ kind: 'blog' }, {}), undefined)
})

test('draft wording appears only on sample stories', () => {
  const data = { title: 'CSR', year_label: 'Illustrative year', initiative_label: 'Proposed', article_label: 'Draft' }
  const post = { kind: 'csr', year: 2026 } as never
  const sample = { kind: 'csr', year: 2026, sample_content: true } as never
  assert.equal(csrCardLabel(post, data), '2026')
  assert.equal(csrArticleLabel(post, data), '2026')
  assert.equal(csrCardLabel(sample, data), 'Illustrative year: 2026 · Proposed')
  assert.equal(csrArticleLabel(sample, data), 'Draft · Illustrative year: 2026')
})

function fake(overrides: Record<string, unknown> = {}) {
  const writes: [string, string, unknown?][] = []
  const item = (slug: string, data: object, extra = {}) => ({ id: slug, slug, status: 'published', data, liveRevisionId: 'a', draftRevisionId: null, ...extra })
  const reads: Record<string, unknown> = {
    '/content/posts?limit=100': { items: [
      item('young-minds-engineering', { kind: 'csr', category: 'Education' }),
      item('a-new-story', { kind: 'blog', category: 'News' }),
      item('safer-workplaces-communities', { kind: 'csr', category: 'Community' }, { draftRevisionId: 'b' }),
    ] },
    '/schema/collections/posts?includeFields=true': { item: { fields: [{ slug: 'category', validation: { options: ['Article', 'Education'] } }] } },
    '/schema/collections': { items: [{ slug: 'pages' }] },
    '/content/pages?limit=1': { items: [] },
    '/content/pages/trash?limit=1': { items: [] },
    ...overrides,
  }
  const request = async (method: string, path: string, body?: unknown) => {
    if (method === 'GET') return reads[path]
    writes.push(body === undefined ? [method, path] : [method, path, body])
  }
  return { writes, request }
}

test('the migration reports without writing', async () => {
  const { writes, request } = fake()
  assert.ok((await migrate(request, false)).length)
  assert.deepEqual(writes, [])
})

test('the migration moves CSR categories, marks sample stories, and leaves drafts alone', async () => {
  const { writes, request } = fake()
  const report = await migrate(request, true)
  assert.deepEqual(writes, [
    ['PUT', '/content/posts/young-minds-engineering', { data: { sample_content: true, csr_category: 'Education', category: null } }],
    ['POST', '/content/posts/young-minds-engineering/publish', {}],
    ['DELETE', '/schema/collections/pages'],
  ])
  // A skipped CSR story still holds its old value, so the dropdown keeps it.
  assert.ok(report.some(line => line.includes('safer-workplaces-communities') && line.includes('draft')))
})

test('a Pages type holding anything is kept', async () => {
  const { writes, request } = fake({ '/content/pages?limit=1': { items: [{}] } })
  await migrate(request, true)
  assert.ok(!writes.some(([method]) => method === 'DELETE'))
})
