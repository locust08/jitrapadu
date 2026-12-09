import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { media } from '../../scripts/seed/media.ts'
import { buildSeed } from '../../scripts/seed/build-seed.ts'

test('media() refuses a source file that does not exist', () => {
  assert.throws(() => media('sites/figma-jitrapadu/shared/no-such-file.png', 'x'), /no-such-file/)
})

test('media() copies the asset beside the seed and keeps same-named sources apart', () => {
  const a = media('sites/figma-jitrapadu/shared/d777f.png', 'Logo')
  const b = media('sites/figma-jitrapadu/editorial/site-team.png', 'Team')
  assert.equal(a.$media.alt, 'Logo')
  assert.notEqual(a.$media.file, b.$media.file)
  assert.ok(existsSync(path.join('seed', a.$media.file)))
})

test('buildSeed() produces a version 1 seed with content keyed by collection', () => {
  const seed = buildSeed([{ collection: { slug: 'demo', label: 'Demo', fields: [] }, entries: [{ id: 'demo-main', slug: 'main', data: {} }] }])
  assert.equal(seed.version, '1')
  assert.deepEqual(seed.collections?.map(c => c.slug), ['demo'])
  assert.equal(seed.content?.demo.length, 1)
})
