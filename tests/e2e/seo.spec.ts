import { expect, test } from '@playwright/test'

const pages = ['/', '/about-us', '/our-factory', '/solutions/telecom-tower-monopole', '/portfolio', '/portfolio/rapid-deployment-system', '/blog', '/blog/news', '/csr', '/contact-us', '/privacy-policy']

test('each page has its own title, description, canonical, H1 and JSON-LD', async ({ page }) => {
  const titles = new Set<string>(), descriptions = new Set<string>()
  for (const path of pages) {
    await page.goto(path)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', new RegExp(`^https?://[^/]+${path}$`))
    titles.add(await page.title())
    descriptions.add((await page.locator('meta[name=description]').getAttribute('content'))!)
    const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)
    expect(data['@graph'].map((item: { '@type': string }) => item['@type'])).toContain('Organization')
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(path === '/' ? 0 : 1)
  }
  expect(titles.size).toBe(pages.length)
  expect(descriptions.size).toBe(pages.length)
})

test('images are resized, and load lazily below the hero', async ({ page }) => {
  await page.goto('/about-us')
  const sources = await page.locator('main img').evaluateAll(images => images.map(image => image.getAttribute('src')!))
  expect(sources.filter(src => !src.startsWith('/_image?') && !src.endsWith('.svg'))).toEqual([])
  expect(await page.locator('main img[loading=lazy]').count()).toBeGreaterThan(5)
  const file = await page.request.get(sources.find(src => src.startsWith('/_image?'))!)
  expect(file.headers()['content-type']).toBe('image/webp')
})

test('slash and case variants redirect to one address', async ({ request }) => {
  for (const [from, to] of [['/about-us/', '/about-us'], ['/portfolio/?a=1', '/portfolio?a=1'], ['/About-Us', '/about-us']]) {
    const response = await request.get(from, { maxRedirects: 0 })
    expect(response.status()).toBe(308)
    expect(response.headers().location).toBe(to)
  }
})

test('robots.txt allows media, and the sitemap lists real addresses once', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toContain('Allow: /_emdash/api/media/file/')
  const urls = [...(await (await request.get('/sitemap.xml')).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]).pathname)
  expect(new Set(urls).size).toBe(urls.length)
  expect(urls).toEqual(expect.arrayContaining(['/', '/blog/events', '/portfolio/rapid-deployment-system', '/csr/young-minds-engineering']))
  for (const path of urls) expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(200)
  expect((await request.get('/sitemap-posts.xml')).status()).toBe(404)
})

test('schema covers visible FAQs and story dates, and landmarks are real elements', async ({ page }) => {
  const graph = async () => JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)['@graph'] as Record<string, any>[]
  await page.goto('/solutions/rapid-deployment-system')
  const faq = (await graph()).find(item => item['@type'] === 'FAQPage')!
  expect(faq.mainEntity.length).toBe(await page.locator('.tower-faq button').count())
  await expect(page.locator('footer')).toHaveCount(1)
  await page.goto('/news-events/inside-steel-fabrication')
  expect((await graph()).find(item => item['@type'] === 'BlogPosting')!.dateModified).toMatch(/^\d{4}-\d\d-\d\dT/)
})

test('category pages have their own H1', async ({ page }) => {
  for (const [path, name] of [['/blog/news', /^Blog ?: News$/], ['/blog/events', /^Blog ?: Events$/], ['/portfolio/rapid-deployment-system', /^Portfolio ?: Rapid Deployment System$/]] as const) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name })).toHaveCount(1)
  }
})
