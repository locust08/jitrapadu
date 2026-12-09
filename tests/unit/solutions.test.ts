import test from 'node:test'
import assert from 'node:assert/strict'
import { solutions } from '../../scripts/seed/solutions.ts'
import { projects } from '../../scripts/seed/projects.ts'

const data = (slug: string) => solutions.find(m => m.collection.slug === slug)!.entries[0].data as Record<string, any>
const counts = (d: Record<string, any>) => [d.products.length, d.steps.length, d.applications.length, d.faqs.length]

test('solution seeds match today\'s product, step, application and question counts', () => {
  assert.deepEqual(counts(data('page_solution_tower')), [6, 10, 7, 5])
  assert.equal(data('page_solution_tower').title, 'Telecom Tower & Monopole Solutions')
  assert.deepEqual(counts(data('page_solution_rds')).slice(0, 3), [6, 10, 8])
  assert.deepEqual(counts(data('page_solution_smart')).slice(0, 3), [7, 10, 8])
})

test('nine projects, three per solution, in today\'s order', () => {
  assert.equal(projects.entries.length, 9)
  assert.equal(projects.entries[0].data.title, 'Teluk Muroh, Manjung, Perak')
  for (const solution of ['telecom-tower-monopole', 'rapid-deployment-system', 'smart-pole-lamp-pole']) {
    assert.equal(projects.entries.filter(e => e.data.solution === solution).length, 3)
  }
})
