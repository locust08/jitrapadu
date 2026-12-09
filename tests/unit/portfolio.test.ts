import test from 'node:test'
import assert from 'node:assert/strict'
import { portfolio } from '../../scripts/seed/portfolio.ts'

test('portfolio seed has one banner and description per solution', () => {
  const data = portfolio.entries[0].data as Record<string, any>
  assert.equal(data.intro_title, 'Proven Projects Across Telecom, Smart Infrastructure and Custom Steel Solutions')
  assert.deepEqual(data.categories.map((c: { solution: string }) => c.solution), ['telecom-tower-monopole', 'rapid-deployment-system', 'smart-pole-lamp-pole'])
  assert.equal(data.cta_label, 'Discuss Your Project')
})
