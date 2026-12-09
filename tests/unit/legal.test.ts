import test from 'node:test'
import assert from 'node:assert/strict'
import { legal } from '../../scripts/seed/legal.ts'
import { legalContent } from '../../legacy/src/components/sites/figma-jitrapadu/legal-content.ts'

test('legal seed carries today\'s titles and paragraphs unchanged', () => {
  for (const [key, source] of Object.entries(legalContent)) {
    const module = legal.find(m => m.collection.slug === `page_${key.replace(/-/g, '_')}`)
    assert.ok(module, key)
    const data = module.entries[0].data as { title: string; paragraphs: { text: string }[] }
    assert.equal(data.title, source.title)
    assert.deepEqual(data.paragraphs.map(p => p.text), [...source.paragraphs])
  }
})
