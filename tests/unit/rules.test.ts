import test from 'node:test'
import assert from 'node:assert/strict'
import { imageSrc, latest, lines, present, telHref } from '../../src/content/rules.ts'

test('present() treats whitespace-only text as empty', () => {
  assert.equal(present('  \n '), false)
  assert.equal(present(undefined), false)
  assert.equal(present('a'), true)
})

test('lines() splits headings on newlines', () => {
  assert.deepEqual(lines('a\nb'), ['a', 'b'])
  assert.deepEqual(lines('a\r\nb'), ['a', 'b'])
})

test('telHref() dials Malaysian local numbers with +60', () => {
  assert.equal(telHref('017-7982984'), 'tel:+60177982984')
  assert.equal(telHref('+603 3343 5663'), 'tel:+60333435663')
  assert.equal(telHref('call us'), undefined)
})

test('imageSrc() builds a host-free media URL, and nothing for an empty field', () => {
  assert.equal(imageSrc({ id: 'x', meta: { storageKey: 'ABC.png' } }), '/_emdash/api/media/file/ABC.png')
  assert.equal(imageSrc({ id: 'x', src: '/_emdash/api/media/file/x' }), '/_emdash/api/media/file/x')
  assert.equal(imageSrc(undefined), undefined)
  assert.equal(imageSrc(null), undefined)
})

test('latest() keeps the newest added, newest first', () => {
  const items = [
    { slug: 'a', createdAt: new Date('2026-12-01'), display_order: 10 },
    { slug: 'd', createdAt: new Date('2026-12-23'), display_order: 100 },
    { slug: 'b', createdAt: new Date('2026-12-09'), display_order: 20 },
    { slug: 'c', createdAt: new Date('2026-12-09'), display_order: 30 },
  ]
  assert.deepEqual(latest(items, 3).map(item => item.slug), ['d', 'c', 'b'])
  assert.deepEqual(latest(items.slice(0, 1), 3).map(item => item.slug), ['a'])
})
