import test from 'node:test'
import assert from 'node:assert/strict'
import { postDateLabel, relatedPosts, sortPosts } from '../../src/content/rules.ts'
import { posts } from '../../scripts/seed/posts.ts'

const post = (slug: string, display_order: number, publish_date?: string) => ({ slug, display_order, publish_date })

test('dated posts come first, newest first; undated keep their display order', () => {
  const sorted = sortPosts([post('b', 20), post('old', 5, '2025-01-01T00:00:00Z'), post('a', 10), post('new', 99, '2026-01-01T00:00:00Z')])
  assert.deepEqual(sorted.map(p => p.slug), ['new', 'old', 'a', 'b'])
})

test('related posts are the first three others', () => {
  const all = [post('a', 1), post('b', 2), post('c', 3), post('d', 4), post('e', 5)]
  assert.deepEqual(relatedPosts(all, 'b').map(p => p.slug), ['a', 'c', 'd'])
})

test('an undated post shows the editable wording', () => {
  assert.equal(postDateLabel(post('a', 1), 'Date to be confirmed'), 'Date to be confirmed')
  assert.equal(postDateLabel(post('a', 1, '2026-03-05T00:00:00Z'), 'x'), '5 March 2026')
})

test('seed has six blog posts and four CSR stories in today\'s order', () => {
  const of = (kind: string) => posts.entries.filter(entry => entry.data.kind === kind)
  assert.equal(of('blog').length, 6)
  assert.equal(of('csr').length, 4)
  assert.equal(of('blog')[0].slug, 'planning-flexible-network-deployment')
  assert.deepEqual(of('csr').map(entry => entry.data.year), [2026, 2025, 2024, 2025])
})
