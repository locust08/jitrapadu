// What an editor can do to the content, and what the public site does with it.
// Run with `npm run test:editing`: it needs a disposable database and the dev-only sign-in.
import { deflateSync, crc32 } from 'node:zlib'
import { test, expect, type APIRequestContext, type Page } from '@playwright/test'
import { syncFields } from '../../scripts/sync-fields'

test.describe.configure({ mode: 'default' })

let admin: APIRequestContext
const headers = { 'X-EmDash-Request': '1' }

test.beforeAll(async ({ playwright, baseURL }) => {
  admin = await playwright.request.newContext({ baseURL })
  expect((await admin.get('/_emdash/api/setup/dev-bypass?content=0')).ok()).toBe(true)
})
test.afterAll(() => admin.dispose())

async function ok(response: Awaited<ReturnType<APIRequestContext['get']>>) {
  expect(response.ok(), `${response.url()} ${response.status()} ${await response.text()}`).toBe(true)
  return ((await response.json()) as { data: any }).data
}
type Item = { id: string; slug: string; data: Record<string, unknown> }
const get = async (collection: string, id: string): Promise<Item> => (await ok(await admin.get(`/_emdash/api/content/${collection}/${id}`))).item
const list = async (collection: string): Promise<Item[]> => (await ok(await admin.get(`/_emdash/api/content/${collection}?limit=100`))).items
const save = async (collection: string, id: string, body: object) => ok(await admin.put(`/_emdash/api/content/${collection}/${id}`, { headers, data: body }))
const publish = async (collection: string, id: string) => ok(await admin.post(`/_emdash/api/content/${collection}/${id}/publish`, { headers, data: {} }))
const unpublish = async (collection: string, id: string) => ok(await admin.post(`/_emdash/api/content/${collection}/${id}/unpublish`, { headers, data: {} }))

async function edit(collection: string, id: string, data: Record<string, unknown>) {
  const item = await get(collection, id)
  await save(collection, item.id, { data })
  await publish(collection, item.id)
}

function watch(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  return errors
}

const overflows = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

function png(width: number, height: number): Buffer {
  const chunk = (type: string, body: Buffer) => {
    const head = Buffer.alloc(4); head.writeUInt32BE(body.length)
    const rest = Buffer.concat([Buffer.from(type), body])
    const tail = Buffer.alloc(4); tail.writeUInt32BE(crc32(rest) >>> 0)
    return Buffer.concat([head, rest, tail])
  }
  const header = Buffer.alloc(13); header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4); header[8] = 8; header[9] = 2
  const rows = Buffer.alloc((width * 3 + 1) * height, 120)
  for (let y = 0; y < height; y++) rows[y * (width * 3 + 1)] = 0
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))])
}

test('a published edit shows; a saved draft does not', async ({ page }) => {
  await edit('page_home', 'main', { hero_title: 'Edited heading' })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Edited heading')
  const home = await get('page_home', 'main')
  await save('page_home', home.id, { data: { hero_title: 'Draft only heading' } })
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Edited heading')
})

test('markup typed into a heading is shown literally', async ({ page }) => {
  await edit('page_disclaimer', 'main', { title: 'A <b> & "c"' })
  await page.goto('/disclaimer')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A <b> & "c"')
  await expect(page.locator('h1 b')).toHaveCount(0)
})

test('a cleared field leaves no empty element behind', async ({ page }) => {
  await edit('page_site', 'main', { cta_text: '', fax: '', affiliate_logo: null })
  await edit('page_blog', 'main', { draft_note: '' })
  await page.goto('/blog')
  await expect(page.locator('.editorial-draft-note')).toHaveCount(0)
  const empty = await page.locator('[data-name="Footer with CTA"]').evaluate(footer =>
    [...footer.querySelectorAll('p, a, img')].filter(element => element.tagName === 'IMG' ? !element.getAttribute('src') : !element.textContent?.trim() && !element.children.length).length)
  expect(empty).toBe(0)
})

test('the SEO panel sets the page title and description', async ({ page }) => {
  const item = await get('page_privacy_policy', 'main')
  await save('page_privacy_policy', item.id, { seo: { title: 'Search title', description: 'Search description' } })
  await publish('page_privacy_policy', item.id)
  await page.goto('/privacy-policy')
  await expect(page).toHaveTitle('Search title')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'Search description')
})

test('a very differently shaped image is cropped, not allowed to resize its card', async ({ page }) => {
  const box = async () => (await page.locator('.home-industry').first().boundingBox())!
  await page.goto('/')
  const before = await box()
  const upload = await ok(await admin.post('/_emdash/api/media', { headers, multipart: { file: { name: 'wide.png', mimeType: 'image/png', buffer: png(3000, 300) } } }))
  const home = await get('page_home', 'main')
  const industries = home.data.industries as Record<string, unknown>[]
  industries[0].image = { provider: 'local', id: upload.item.id, width: 3000, height: 300, mimeType: 'image/png', filename: 'wide.png', meta: { storageKey: upload.item.storageKey } }
  await edit('page_home', 'main', { industries })
  await page.reload()
  await expect(page.locator('.home-industry img').first()).toHaveAttribute('src', new RegExp(upload.item.storageKey))
  const after = await box()
  expect([Math.round(after.width), Math.round(after.height)]).toEqual([Math.round(before.width), Math.round(before.height)])
  await expect(page.locator('.home-industry img').first()).toHaveCSS('object-fit', 'cover')
})

test('empty and doubled lists break nothing', async ({ page }) => {
  const errors = watch(page)
  const partners = await list('partners')
  const projects = (await list('projects')).filter(item => item.data.solution === 'rapid-deployment-system')
  const check = async () => {
    for (const path of ['/', '/solutions/rapid-deployment-system', '/portfolio/rapid-deployment-system']) {
      await page.goto(path)
      expect(await overflows(page), path).toBe(0)
    }
  }
  const rds = await get('page_solution_rds', 'main')

  for (const item of partners) await unpublish('partners', item.id)
  for (const item of projects) await unpublish('projects', item.id)
  await edit('page_solution_rds', 'main', { faqs: [], steps: [] })
  await check()
  await page.goto('/solutions/rapid-deployment-system')
  await expect(page.locator('.tower-featured-heading')).toHaveCount(0)

  for (const [collection, items] of [['partners', partners], ['projects', projects]] as const) {
    for (const item of items) {
      await publish(collection, item.id)
      const copy = (await ok(await admin.post(`/_emdash/api/content/${collection}`, { headers, data: { slug: `${item.slug}-copy`, data: item.data } }))).item
      await publish(collection, copy.id)
    }
  }
  const faqs = rds.data.faqs as unknown[], steps = rds.data.steps as unknown[]
  await edit('page_solution_rds', 'main', { faqs: [...faqs, ...faqs], steps: [...steps, ...steps] })
  await check()
  await page.goto('/solutions/rapid-deployment-system')
  await expect(page.locator('.project-card')).toHaveCount(6)
  expect(errors).toEqual([])
})

test('a very long unbroken word causes no sideways scrolling on a phone', async ({ page }) => {
  const word = 'a'.repeat(80)
  await page.setViewportSize({ width: 390, height: 844 })
  const pages = [['page_home', 'hero_title', '/'], ['page_about', 'hero_title', '/about-us'], ['page_factory', 'hero_title', '/our-factory'], ['page_solution_tower', 'title', '/solutions/telecom-tower-monopole'], ['page_contact', 'title', '/contact-us'], ['page_disclaimer', 'title', '/disclaimer']]
  for (const [collection, field, path] of pages) {
    await edit(collection, 'main', { [field]: word })
    await page.goto(path)
    expect(await overflows(page), path).toBe(0)
    // Nothing may be pushed off the side and clipped either.
    const right = await page.getByText(word).first().evaluate(element => Math.max(...[...element.getClientRects()].map(rect => rect.right)))
    expect(right, path).toBeLessThanOrEqual(391)
  }
})

test('unpublished and draft stories are 404 for visitors', async ({ request }) => {
  const story = await get('posts', 'inside-steel-fabrication')
  await unpublish('posts', story.id)
  expect((await request.get('/news-events/inside-steel-fabrication')).status()).toBe(404)
  const draft = (await ok(await admin.post('/_emdash/api/content/posts', { headers, data: { slug: 'secret-draft', data: { title: 'Secret draft', kind: 'blog', category: 'News' } } }))).item
  expect(draft.status).toBe('draft')
  expect((await request.get('/news-events/secret-draft')).status()).toBe(404)
  expect(await (await request.get('/blog')).text()).not.toContain('Secret draft')
  expect((await request.get('/_emdash/api/content/posts')).status()).toBe(401)
})

test('an invited Editor can publish but cannot manage users or the schema', async ({ page }) => {
  const invite = await ok(await admin.post('/_emdash/api/auth/invite', { headers, data: { email: 'editor@example.test', role: 40 } }))
  const session = await page.context().newCDPSession(page)
  await session.send('WebAuthn.enable')
  await session.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } })
  // The dev server captures mail instead of sending it; without a mail provider the link is returned.
  let link: string = invite.inviteUrl
  if (!link) link = JSON.stringify(await (await admin.get('/_emdash/api/dev/emails')).json()).match(/https?:\/\/[^\s"\\<)]*invite[^\s"\\<)]*/)![0]
  await page.goto(link)
  await page.getByRole('button', { name: /passkey/i }).click()
  await expect.poll(async () => (await page.request.get('/_emdash/api/auth/me')).status(), { timeout: 30000 }).toBe(200)

  const home = (await ok(await page.request.get('/_emdash/api/content/page_home/main'))).item
  await ok(await page.request.put(`/_emdash/api/content/page_home/${home.id}`, { headers, data: { data: { hero_eyebrow: 'Changed by the editor' } } }))
  await ok(await page.request.post(`/_emdash/api/content/page_home/${home.id}/publish`, { headers, data: {} }))
  expect((await page.request.get('/_emdash/api/admin/users')).status()).toBe(403)
  expect((await page.request.post('/_emdash/api/auth/invite', { headers, data: { email: 'other@example.test', role: 40 } })).status()).toBe(403)
  expect((await page.request.post('/_emdash/api/schema/collections', { headers, data: { slug: 'sneaky', label: 'Sneaky' } })).status()).toBe(403)
  expect((await page.request.delete('/_emdash/api/schema/collections/partners', { headers })).status()).toBe(403)
})

test('a page heading cannot be saved empty', async () => {
  for (const [collection, field] of [['page_home', 'hero_title'], ['page_contact', 'title'], ['page_solution_tower', 'title']]) {
    const item = await get(collection, 'main')
    const response = await admin.put(`/_emdash/api/content/${collection}/${item.id}`, { headers, data: { data: { [field]: '' } } })
    expect(response.status(), collection).toBe(400)
  }
})

test('every banner and photo slot crops a differently shaped image', async ({ page }) => {
  const upload = await ok(await admin.post('/_emdash/api/media', { headers, multipart: { file: { name: 'tall.png', mimeType: 'image/png', buffer: png(300, 3000) } } }))
  const image = { provider: 'local', id: upload.item.id, width: 300, height: 3000, mimeType: 'image/png', filename: 'tall.png', meta: { storageKey: upload.item.storageKey } }
  const about = await get('page_about', 'main')
  const photos = about.data.team_photos as Record<string, unknown>[]
  photos[2].image = image
  await edit('page_about', 'main', { hero_image: image, team_photos: photos })
  await page.goto('/about-us')
  const slots = page.locator(`img[src*="${upload.item.storageKey}"]`)
  await expect(slots).toHaveCount(2)
  for (const slot of await slots.all()) await expect(slot).toHaveCSS('object-fit', 'cover')
})

test('more cleared wording leaves no empty heading, paragraph or dead link', async ({ page }) => {
  const contact = await get('page_contact', 'main')
  const about = await get('page_about', 'main')
  const resources = await get('page_resources', 'main')
  const rds = await get('page_solution_rds', 'main')
  const rows = (value: unknown, change: Record<string, unknown>) => (value as Record<string, unknown>[]).map(row => ({ ...row, ...change }))
  await edit('page_contact', 'main', { consent_text: '', submit_label: '', address_heading: '', directions_label: '', people: rows(contact.data.people, { heading: '' }) })
  await edit('page_home', 'main', { stat_one_label: '', stat_two_label: '', about_button_url: null, factory_button_url: null })
  await edit('page_about', 'main', { milestones: rows(about.data.milestones, { year: '' }) })
  await edit('page_resources', 'main', { cards: rows(resources.data.cards, { url: '' }) })
  await edit('page_solution_rds', 'main', { faqs: rows(rds.data.faqs, { answer: '' }) })
  await edit('page_blog', 'main', { undated_label: '', article_undated_label: '' })
  await edit('page_csr', 'main', { intro_title: '' })
  const story = (await list('posts')).find(item => item.data.kind === 'blog' && item.data.category !== undefined && !item.data.publish_date && item.slug !== 'inside-steel-fabrication' && item.slug !== 'secret-draft')!
  for (const path of ['/contact-us', '/', '/about-us', '/resources', '/solutions/rapid-deployment-system', '/blog', `/news-events/${story.slug}`, '/csr']) {
    await page.goto(path)
    const bad = await page.locator('main').evaluate(main => [...main.querySelectorAll('h1,h2,h3,h4,p,a:not(.home-solution),button,label > span')]
      .filter(element => !element.closest('dialog') && (!element.closest('[aria-hidden="true"]') || element.matches('.tower-faq-answer')))
      .filter(element => (element.tagName === 'A' && !element.hasAttribute('href'))
        || (!element.textContent?.trim() && !element.children.length && !element.getAttribute('aria-label'))
        || (element.matches('button, a') && !element.textContent?.trim() && !element.getAttribute('aria-label') && !element.querySelector('img[alt]:not([alt=""])') && element.getAttribute('aria-hidden') !== 'true' && element.getAttribute('tabindex') !== '-1'))
      .map(element => element.outerHTML.slice(0, 120)))
    expect(bad, path).toEqual([])
  }
})

test('a script address typed into a link field is never rendered as a link', async ({ page }) => {
  const home = await get('page_home', 'main')
  const resources = await get('page_resources', 'main')
  const bad = (value: unknown) => (value as Record<string, unknown>[]).map(row => ({ ...row, url: ' JavaScript:alert(1)' }))
  await edit('page_home', 'main', { solutions: bad(home.data.solutions) })
  await edit('page_resources', 'main', { cards: bad(resources.data.cards) })
  for (const path of ['/', '/resources']) {
    await page.goto(path)
    await expect(page.locator('a[href*="alert(1)" i]'), path).toHaveCount(0)
  }
})

test('a long unbroken word inside a card is not clipped on a phone', async ({ page }) => {
  const word = 'b'.repeat(80)
  await page.setViewportSize({ width: 390, height: 844 })
  const project = (await list('projects')).find(item => item.data.solution === 'telecom-tower-monopole')!
  await edit('projects', project.id, { title: word })
  const story = (await list('posts')).find(item => item.data.kind === 'blog' && item.slug !== 'inside-steel-fabrication' && item.slug !== 'secret-draft')!
  await edit('posts', story.id, { excerpt: word })
  for (const path of ['/portfolio', '/blog']) {
    await page.goto(path)
    expect(await overflows(page), path).toBe(0)
    const clipped = await page.getByText(word).first().evaluate(element => element.getBoundingClientRect().right > 391 || element.scrollWidth > element.clientWidth + 1)
    expect(clipped, path).toBe(false)
  }
})

test('renaming a published story redirects its old address', async ({ request }) => {
  for (const [slug, base] of [['tower-design-considerations', '/news-events'], ['young-minds-engineering', '/csr']]) {
    const story = await get('posts', slug)
    for (const next of [`${slug}-renamed`, `${slug}-final`]) {
      await save('posts', story.id, { slug: next })
      await publish('posts', story.id)
    }
    for (const old of [slug, `${slug}-renamed`]) {
      expect([301, 308]).toContain((await request.get(`${base}/${old}`, { maxRedirects: 0 })).status())
      const response = await request.get(`${base}/${old}`)
      expect(response.status(), old).toBe(200)
      expect(new URL(response.url()).pathname).toBe(`${base}/${slug}-final`)
    }
  }
  expect((await request.get('/csr/never-existed', { maxRedirects: 0 })).status()).toBe(404)
})

test('a redirect rule made in the admin is followed, and can mark a page as gone', async ({ request }) => {
  await ok(await admin.post('/_emdash/api/redirects', { headers, data: { source: '/old-factory', destination: '/our-factory', type: 301 } }))
  await ok(await admin.post('/_emdash/api/redirects', { headers, data: { source: '/retired-page', destination: '/', type: 410 } }))
  for (const path of ['/old-factory', '/old-factory/']) {
    const response = await request.get(path, { maxRedirects: 0 })
    expect(response.status()).toBeGreaterThanOrEqual(301)
    expect(response.headers().location).toMatch(/^\/our-factory$|^\/old-factory$/)
  }
  expect((await request.get('/old-factory')).url()).toContain('/our-factory')
  expect((await request.get('/retired-page', { maxRedirects: 0 })).status()).toBe(410)
})

test('alt text written in the media field is used', async ({ page }) => {
  const home = await get('page_home', 'main')
  const industries = home.data.industries as { image: Record<string, unknown> }[]
  await edit('page_home', 'main', { industries: industries.map((item, index) => index ? item : { ...item, image: { ...item.image, alt: 'Crew lifting a steel section' } }) })
  await page.goto('/')
  await expect(page.getByAltText('Crew lifting a steel section')).toHaveCount(1)
})

test('a story credited to an author names them', async ({ page }) => {
  const byline = await ok(await admin.post('/_emdash/api/admin/bylines', { headers, data: { slug: 'site-engineer', displayName: 'Site Engineer' } }))
  const story = await get('posts', 'site-planning-workshop')
  await save('posts', story.id, { bylines: [{ bylineId: byline.id }] })
  await publish('posts', story.id)
  await page.goto('/news-events/site-planning-workshop')
  await expect(page.getByText('By Site Engineer')).toBeVisible()
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)
  expect(data['@graph'].find((item: { '@type': string }) => item['@type'] === 'BlogPosting').author).toEqual([{ '@type': 'Person', name: 'Site Engineer' }])
})

test('social wording, sources, opening hours and category search wording can be edited', async ({ page }) => {
  const graph = async () => JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)['@graph'] as Record<string, any>[]
  await edit('page_about', 'main', { social_title: 'Shared about title', social_description: 'Shared about description' })
  await page.goto('/about-us')
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Shared about title')
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', 'Shared about description')
  await expect(page).toHaveTitle('About Us | Jitrapadu Engineering')

  await edit('page_site', 'main', { opening_hours: 'Monday to Friday, 9am to 6pm' })
  await page.goto('/contact-us')
  await expect(page.locator('footer')).toContainText('Monday to Friday, 9am to 6pm')

  const story = await get('posts', 'inside-steel-fabrication')
  await save('posts', story.id, { data: { sources: [{ title: 'Standards body', url: 'https://example.org/standard' }] } })
  await publish('posts', story.id)
  await page.goto('/news-events/inside-steel-fabrication')
  await expect(page.getByRole('link', { name: 'Standards body' })).toHaveAttribute('href', 'https://example.org/standard')
  expect((await graph()).find(item => item['@type'] === 'BlogPosting')!.citation).toEqual(['https://example.org/standard'])

  await edit('page_blog', 'main', { meta_title_news: 'Company news from Klang', meta_description_news: 'News wording for search.' })
  await page.goto('/blog/news')
  await expect(page).toHaveTitle('Company news from Klang')
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', 'News wording for search.')

  const portfolio = await get('page_portfolio', 'main')
  const categories = portfolio.data.categories as { solution: string }[]
  await edit('page_portfolio', 'main', { categories: categories.map(item => item.solution === 'rapid-deployment-system' ? { ...item, meta_title: 'RDS projects', meta_description: 'RDS wording for search.' } : item) })
  await page.goto('/portfolio/rapid-deployment-system')
  await expect(page).toHaveTitle('RDS projects')
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', 'RDS wording for search.')
})

test('categories can be renamed, and a new story carries no sample wording', async ({ page }) => {
  await edit('page_blog', 'main', { name_news: 'Company news' })
  await page.goto('/blog/news')
  await expect(page).toHaveTitle('Company news from Klang')
  await expect(page.getByRole('button', { name: 'Company news' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.archive-category-intro h2')).toHaveText('Company news')

  const portfolio = await get('page_portfolio', 'main')
  const categories = portfolio.data.categories as { solution: string }[]
  await edit('page_portfolio', 'main', { categories: categories.map(item => item.solution === 'rapid-deployment-system' ? { ...item, name: 'Rapid masts' } : item) })
  await page.goto('/portfolio/rapid-deployment-system')
  await expect(page.locator('.portfolio-category-intro h2')).toHaveText('Rapid masts')
  await expect(page.locator('.portfolio-filters')).toContainText('Rapid masts')

  const created = await ok(await admin.post('/_emdash/api/content/posts', { headers, data: { slug: 'a-real-story', data: { title: 'A real story', kind: 'csr', csr_category: 'Community', year: 2026 } } }))
  await publish('posts', created.item.id)
  await edit('page_csr', 'main', { name_community: 'Local people' })
  await page.goto('/csr/a-real-story')
  await expect(page.locator('.article-body .post-category')).toHaveText('Local people')
  await expect(page.locator('.article-body .post-date')).toHaveText('2026')
  await expect(page.locator('.article-draft')).toHaveCount(0)
  await unpublish('posts', created.item.id)
})

test('a fixed page whose slug was changed still shows its content', async ({ page }) => {
  const entry = await get('page_terms_and_conditions', 'main')
  await save('page_terms_and_conditions', entry.id, { slug: 'our-terms', data: { title: 'Renamed slug terms' } })
  await publish('page_terms_and_conditions', entry.id)
  const response = await page.goto('/terms-and-conditions')
  expect(response!.status()).toBe(200)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Renamed slug terms')
  expect(await (await page.request.get('/sitemap.xml')).text()).toContain('/terms-and-conditions</loc>')
  await save('page_terms_and_conditions', entry.id, { slug: 'main' })
  await publish('page_terms_and_conditions', entry.id)
})

test('the field sync adds a field missing from a live database', async () => {
  await ok(await admin.delete('/_emdash/api/schema/collections/page_resources/fields/social_title', { headers }))
  const request = async (method: string, path: string, body?: unknown) => ok(await admin.fetch(`/_emdash/api${path}`, { method, headers, data: body }))
  const { modules } = await import('../../scripts/seed/modules')
  const collections = modules.map(module => module.collection)
  expect(await syncFields(request, collections, true)).toEqual(['page_resources.social_title'])
  expect(await syncFields(request, collections, false)).toEqual([])
})

test('a page whose content cannot be read is a 500 error page, not a blank 200', async ({ request }) => {
  const entry = await get('page_disclaimer', 'main')
  await unpublish('page_disclaimer', entry.id)
  const broken = await request.get('/disclaimer')
  expect(broken.status()).toBe(500)
  expect(await broken.text()).toContain('Something went wrong')
  await publish('page_disclaimer', entry.id)
  const site = await get('page_site', 'main')
  await unpublish('page_site', site.id)
  const everywhere = await request.get('/')
  expect(everywhere.status()).toBe(500)
  expect(await everywhere.text()).toContain('Something went wrong')
  await publish('page_site', site.id)
  expect((await request.get('/')).status()).toBe(200)
})
