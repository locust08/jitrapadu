import test from 'node:test'
import assert from 'node:assert/strict'
import { legal } from '../../scripts/seed/legal.ts'

test('the three legal pages are seeded with their titles and paragraphs', () => {
  const pages = legal.map(module => [module.collection.slug, (module.entries[0].data as any).title])
  assert.deepEqual(pages, [['page_disclaimer', 'Disclaimer'], ['page_privacy_policy', 'Privacy Policy'], ['page_terms_and_conditions', 'Terms & Conditions']])
  for (const module of legal) assert.ok((module.entries[0].data as any).paragraphs.every((p: { text: string }) => p.text.trim()))
})
