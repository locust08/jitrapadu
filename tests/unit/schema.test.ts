import assert from 'node:assert/strict'
import test from 'node:test'
import { syncFields } from '../../scripts/sync-fields'

const desired = [{ slug: 'demo', label: 'Demo', fields: [
  { slug: 'title', label: 'Title', type: 'string' as const },
  { slug: 'added', label: 'Added', type: 'text' as const },
  { slug: 'rows', label: 'Rows', type: 'repeater' as const, validation: { subFields: [{ slug: 'a', label: 'A', type: 'string' as const }, { slug: 'b', label: 'B', type: 'string' as const }] } },
] }]
const live = [{ slug: 'title', type: 'string', label: 'Renamed by an admin' }, { slug: 'rows', type: 'repeater', validation: { minItems: 1, subFields: [{ slug: 'a', label: 'Mine', type: 'string' }] } }]

function fake() {
  const writes: [string, string, any][] = []
  const request = async (method: string, path: string, body?: unknown) => {
    if (method === 'GET') return { item: { fields: live } }
    writes.push([method, path, body])
  }
  return { writes, request }
}

test('a dry run reports and writes nothing', async () => {
  const { writes, request } = fake()
  assert.deepEqual(await syncFields(request, desired, false), ['demo.added', 'demo.rows.b'])
  assert.deepEqual(writes, [])
})

test('only missing fields are added, and existing settings are kept', async () => {
  const { writes, request } = fake()
  await syncFields(request, desired, true)
  assert.deepEqual(writes, [
    ['POST', '/schema/collections/demo/fields', { slug: 'added', label: 'Added', type: 'text' }],
    ['PUT', '/schema/collections/demo/fields/rows', { validation: { minItems: 1, subFields: [{ slug: 'a', label: 'Mine', type: 'string' }, { slug: 'b', label: 'B', type: 'string' }] } }],
  ])
})
