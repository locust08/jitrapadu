import test from 'node:test'
import assert from 'node:assert/strict'
import { factory } from '../../scripts/seed/factory.ts'

test('factory seed matches today\'s sections', () => {
  const data = factory.entries[0].data as Record<string, any>
  assert.equal(data.hero_title, 'Our Factory')
  assert.equal(data.production_title, 'Production Capacity & Delivery')
  assert.deepEqual([data.intro_cards.length, data.stats.length, data.capabilities.length, data.workflow.length, data.benefits.length], [2, 4, 6, 8, 4])
  assert.deepEqual(data.stats.map((s: { from: number; to?: number }) => [s.from, s.to]), [[10, undefined], [350, 500], [2, 4], [60, undefined]])
  assert.match(data.intro_cards[1].text, /79,800 sq\. ft/)
})
