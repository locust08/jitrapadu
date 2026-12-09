import test from 'node:test'
import assert from 'node:assert/strict'
import { home, partners } from '../../scripts/seed/home.ts'
import { clientPartnerLogos } from '../../legacy/src/components/sites/figma-jitrapadu/partner-logos.ts'

test('home seed matches today\'s headings and lists', () => {
  const data = home.entries[0].data as Record<string, any>
  assert.equal(data.hero_title, 'Engineering Excellence, Powering Innovation')
  assert.equal(data.factory_title, 'Built locally.\nDelivered with control.')
  assert.equal(data.industries_title, 'Industries We Serve')
  assert.deepEqual([data.strengths.length, data.industries.length, data.solutions.length], [6, 6, 3])
})

test('partner seed carries every client logo in today\'s order', () => {
  assert.deepEqual(partners.entries.map(entry => entry.data.title), clientPartnerLogos.map(partner => partner.name))
})
