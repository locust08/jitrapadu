import type { Page } from '@playwright/test'

export const PAGES: { name: string; path: string }[] = [
  { name: 'home', path: '/' },
  { name: 'about', path: '/about-us' },
  { name: 'factory', path: '/our-factory' },
  { name: 'contact', path: '/contact-us' },
  { name: 'resources', path: '/resources' },
  { name: 'tower', path: '/solutions/telecom-tower-monopole' },
  { name: 'rds', path: '/solutions/rapid-deployment-system' },
  { name: 'smart-pole', path: '/solutions/smart-pole-lamp-pole' },
  { name: 'portfolio', path: '/portfolio' },
  { name: 'portfolio-tower', path: '/portfolio/telecom-tower-monopole' },
  { name: 'portfolio-rds', path: '/portfolio/rapid-deployment-system' },
  { name: 'portfolio-smart-pole', path: '/portfolio/smart-pole-lamp-pole' },
  { name: 'blog', path: '/blog' },
  { name: 'blog-articles', path: '/blog/articles' },
  { name: 'blog-news', path: '/blog/news' },
  { name: 'blog-events', path: '/blog/events' },
  { name: 'blog-post', path: '/news-events/inside-steel-fabrication' },
  { name: 'csr', path: '/csr' },
  { name: 'csr-post', path: '/csr/young-minds-engineering' },
  { name: 'privacy', path: '/privacy-policy' },
  { name: 'terms', path: '/terms-and-conditions' },
  { name: 'disclaimer', path: '/disclaimer' },
]

// Viewport screenshots of interactive states. `widths` limits a state to the layouts that have it.
export const STATES: { name: string; path: string; widths?: number[]; act: (page: Page) => Promise<void> }[] = [
  { name: 'header-dropdown', path: '/privacy-policy', widths: [1920, 1440], act: async p => { await p.getByRole('button', { name: 'Our Solution' }).click() } },
  { name: 'mobile-menu', path: '/privacy-policy', widths: [390], act: async p => { await p.getByRole('button', { name: 'Open menu' }).click() } },
  { name: 'faq-open', path: '/solutions/rapid-deployment-system', act: async p => { const q = p.locator('.tower-faq button').nth(1); await q.scrollIntoViewIfNeeded(); await q.click() } },
  { name: 'gallery-open', path: '/portfolio/rapid-deployment-system', act: async p => { await p.getByRole('button', { name: 'View project: Kajang, Selangor' }).click() } },
  { name: 'about-expander', path: '/about-us', act: async p => { const c = p.getByRole('button', { name: 'Our vision' }); await c.scrollIntoViewIfNeeded(); await c.click() } },
  { name: 'timeline-moved', path: '/about-us', act: async p => { const b = p.getByRole('button', { name: 'Scroll milestones right' }); await b.scrollIntoViewIfNeeded(); await b.click(); await p.waitForTimeout(800) } },
  { name: 'blog-page-2', path: '/blog', act: async p => { await p.getByRole('navigation', { name: 'Archive pagination' }).getByRole('button', { name: '2' }).click(); await p.waitForTimeout(500) } },
  { name: 'csr-year', path: '/csr', act: async p => { const s = p.locator('.archive-year-filter select'); const year = await s.locator('option').nth(1).getAttribute('value'); await s.selectOption(year!) } },
]

export const WIDTHS = [1920, 1440, 390]

export async function open(page: Page, path: string, width: number) {
  await page.setViewportSize({ width, height: width === 390 ? 844 : 1080 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route(/bugherd\.com|google\.com\/maps/, route => route.abort())
  const response = await page.goto(path, { waitUntil: 'load' })
  // Lazy images only load once scrolled near; walk the page so full-page shots are stable.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)) }
    scrollTo(0, 0)
    // Hidden and off-screen carousel images would otherwise never load.
    for (const image of document.images) image.loading = 'eager'
    await document.fonts.ready
    await Promise.all([...document.images].map(i => i.complete ? null : new Promise(r => { i.onload = i.onerror = r })))
    // Loaded is not yet painted: large images decode off the main thread.
    await Promise.all([...document.images].map(i => i.decode().catch(() => {})))
  })
  // Video frames and shader output differ run to run. Hide them rather than mask, so text above stays compared.
  await page.addStyleTag({ content: 'video, canvas { visibility: hidden !important } .page-breadcrumb, .article-breadcrumb span:nth-last-child(-n+2) { display: none !important }' })
  await page.waitForTimeout(300)
  const broken = await page.evaluate(() => [...document.images].filter(i => i.getAttribute('src') && i.complete && !i.naturalWidth).map(i => i.getAttribute('src')))
  if (broken.length) throw new Error(`Broken images on ${path}: ${broken.join(', ')}`)
  return response
}

export const masks = (page: Page) => [page.locator('iframe')]
