import test from 'node:test'
import assert from 'node:assert/strict'
import { about } from '../../scripts/seed/about.ts'

test('about seed matches today\'s lists', () => {
  const data = about.entries[0].data as Record<string, any>
  assert.equal(data.hero_title, 'About Jitrapadu Engineering Sdn Bhd')
  assert.deepEqual(
    [data.purpose.length, data.values.length, data.team_photos.length, data.certificates.length, data.achievements.length, data.milestones.length],
    [2, 4, 3, 9, 4, 10])
  assert.equal(data.milestones[0].year, '1999')
  assert.equal(data.milestones.at(-1).year, '2025 to 2027')
})
