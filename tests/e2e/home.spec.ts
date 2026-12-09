import { test, expect } from '@playwright/test'

test('home shows the hero heading, every partner once, and counters that finish', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error' && !message.text().includes('Failed to load resource')) errors.push(message.text()) })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Engineering Excellence, Powering Innovation')
  await expect(page.locator('.partner-group:not([aria-hidden]) .partner-cell')).toHaveCount(31)
  await page.locator('.home-stat-stack').scrollIntoViewIfNeeded()
  await expect(page.locator('.count-up > [aria-hidden]')).toHaveText(['60+', '350', '500'])
  expect(errors).toEqual([])
})

test('partner logos pause while hovered', async ({ page }) => {
  await page.goto('/')
  const rows = page.locator('.partner-rows')
  await rows.scrollIntoViewIfNeeded()
  await rows.hover()
  await expect(page.locator('.partner-track').first()).toHaveCSS('animation-play-state', 'paused')
})

test('the hero video plays from the media library', async ({ page }) => {
  await page.goto('/')
  const source = await page.locator('video.hero-video').getAttribute('src')
  expect(source).toMatch(/^\/_emdash\/api\/media\/file\//)
  expect((await page.request.get(source!)).status()).toBe(200)
})
