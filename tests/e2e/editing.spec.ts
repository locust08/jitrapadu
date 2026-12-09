// What an editor can do to the content, and what the public site does with it.
// Run with `npm run test:editing`: it needs a disposable database and the dev-only sign-in.
import { deflateSync, crc32 } from 'node:zlib'
import { test, expect, type APIRequestContext, type Page } from '@playwright/test'

test.describe.configure({ mode: 'serial' })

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
    for (const path of ['/', '/solutions/rapid-deployment-system', '/portfolio/rapid-deployment-system/']) {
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
