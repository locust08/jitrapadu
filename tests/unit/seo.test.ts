import assert from 'node:assert/strict'
import test from 'node:test'
import { resized, srcSet } from '../../src/content/images'
import { breadcrumbList, canonicalUrl, isReviewHost, jsonLd, normalizedPath, robotsTxt, sitemapXml, summary, withHeader } from '../../src/content/seo'

const origin = 'https://example.com'

test('local raster images are served resized as WebP', () => {
  assert.equal(resized('/_emdash/api/media/file/A.png', 640), '/_image?href=%2F_emdash%2Fapi%2Fmedia%2Ffile%2FA.png&w=640&q=80&f=webp')
  assert.equal(srcSet('/sites/a.jpg', 800), `${resized('/sites/a.jpg', 480)} 480w, ${resized('/sites/a.jpg', 768)} 768w, ${resized('/sites/a.jpg', 800)} 800w`)
})

test('vectors, videos and remote files are left alone', () => {
  for (const src of ['/sites/a.svg', '/videos/a.mp4', 'https://elsewhere.test/a.png']) {
    assert.equal(resized(src, 640), src)
    assert.equal(srcSet(src, 640), undefined)
  }
})

test('one slash and case policy', () => {
  assert.equal(normalizedPath('/about-us/'), '/about-us')
  assert.equal(normalizedPath('/portfolio/rapid-deployment-system///'), '/portfolio/rapid-deployment-system')
  assert.equal(normalizedPath('/'), '/')
})

test('canonical is absolute, without query, and honours an override', () => {
  assert.equal(canonicalUrl(origin, '/about-us/'), 'https://example.com/about-us')
  assert.equal(canonicalUrl(origin, '/'), 'https://example.com/')
  assert.equal(canonicalUrl(origin, '/about-us', 'https://other.test/x'), 'https://other.test/x')
  assert.equal(canonicalUrl(origin, '/about-us', '/company'), 'https://example.com/company')
})

test('only the review host and local hosts are kept out of search', () => {
  for (const host of ['jitrapadu.sites.locus-t.com', 'jitrapadu-production.easondev.workers.dev', 'localhost', '127.0.0.1']) assert.equal(isReviewHost(host), true)
  for (const host of ['www.jitrapadu.com', 'jitrapadu.com', 'www.jitrapadu.com.my']) assert.equal(isReviewHost(host), false)
})

test('JSON-LD cannot break out of its script element', () => {
  const text = jsonLd({ name: '</script><script>alert(1)</script>' })
  assert.ok(!text.includes('<'))
  assert.equal(JSON.parse(text).name, '</script><script>alert(1)</script>')
})

test('breadcrumb positions and absolute items', () => {
  const list = breadcrumbList(origin, [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }])
  assert.deepEqual(list.itemListElement.map(item => [item.position, item.item]), [[1, 'https://example.com/'], [2, 'https://example.com/blog']])
})

test('default robots rules keep the CMS closed but its media open', () => {
  const text = robotsTxt(origin)
  assert.match(text, /^Allow: \/_emdash\/api\/media\/file\/$/m)
  assert.match(text, /^Disallow: \/_emdash\/$/m)
  assert.match(text, /^Sitemap: https:\/\/example\.com\/sitemap\.xml$/m)
  assert.equal(robotsTxt(origin, 'User-agent: *\nDisallow:'), 'User-agent: *\nDisallow:\n\nSitemap: https://example.com/sitemap.xml\n')
})

test('sitemap escapes, deduplicates and keeps the last change', () => {
  const xml = sitemapXml(origin, [{ path: '/a', lastmod: '2026-01-01T00:00:00.000Z' }, { path: '/a' }, { path: '/b&c' }])
  assert.equal(xml.match(/<loc>/g)!.length, 2)
  assert.match(xml, /<loc>https:\/\/example\.com\/b&amp;c<\/loc>/)
  assert.match(xml, /<lastmod>2026-01-01T00:00:00\.000Z<\/lastmod>/)
})

test('a description is cut from published text at a word', () => {
  assert.equal(summary(undefined, '  ', 'Short text.'), 'Short text.')
  assert.equal(summary('one\n two'), 'one two')
  const long = summary('word '.repeat(60))!
  assert.ok(long.length <= 160 && long.endsWith('word…'))
  assert.equal(summary(), undefined)
})

test('a redirect target never becomes another host', () => {
  assert.equal(normalizedPath('//Evil.test/'), '/Evil.test')
})

test('the CMS switch blocks AI training crawlers without blocking search', () => {
  const text = robotsTxt(origin, null, true)
  assert.match(text, /User-agent: GPTBot\nDisallow: \//)
  assert.match(text, /User-agent: Google-Extended\nDisallow: \//)
  assert.doesNotMatch(text, /User-agent: (Googlebot|OAI-SearchBot|Bingbot)/)
  assert.doesNotMatch(robotsTxt(origin), /GPTBot/)
})

test('a header can be added to a response whose headers are locked', () => {
  const locked = Response.redirect('https://example.com/a', 301)
  const result = withHeader(locked, 'X-Robots-Tag', 'noindex')
  assert.equal(result.headers.get('x-robots-tag'), 'noindex')
  assert.equal(result.status, 301)
  assert.equal(result.headers.get('location'), 'https://example.com/a')
})
