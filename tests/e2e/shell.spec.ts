import { test, expect } from '@playwright/test'

const robots = 'noindex, nofollow, noarchive'

test('header dropdown opens, closes on Escape and on outside click', async ({ page }) => {
  await page.goto('/privacy-policy')
  const button = page.getByRole('button', { name: 'Our Solution' })
  const link = page.getByRole('link', { name: 'Rapid Deployment System' }).first()
  await button.click()
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await expect(link).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await button.click()
  await page.mouse.click(10, 600) // the open panel covers the heading
  await expect(button).toHaveAttribute('aria-expanded', 'false')
})

test('mobile menu toggles', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/privacy-policy')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'About Us' })).toBeVisible()
  await page.getByRole('button', { name: 'Close menu' }).click()
  await expect(page.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false')
})

test('public pages load BugHerd and ask not to be indexed', async ({ page }) => {
  const response = await page.goto('/privacy-policy')
  expect(response?.headers()['x-robots-tag']).toBe(robots)
  await expect(page.locator('script[src*="bugherd.com/sidebarv2.js?apikey=jcanhtjox8irokx9xiu0vw"]')).toHaveCount(1)
  await expect(page).toHaveTitle('Privacy Policy | Jitrapadu Engineering')
})

test('the admin never loads BugHerd', async ({ page }) => {
  await page.goto('/_emdash/admin')
  await expect(page.locator('script[src*="bugherd"]')).toHaveCount(0)
})

test('an unknown URL is a 404', async ({ request }) => {
  const response = await request.get('/nope')
  expect(response.status()).toBe(404)
  expect(response.headers()['x-robots-tag']).toBe(robots)
})

test('no empty elements in the footer', async ({ page }) => {
  await page.goto('/privacy-policy')
  const empty = await page.locator('[data-name="Footer with CTA"]').evaluate(footer =>
    [...footer.querySelectorAll('p, a, h2, h3, img')].filter(element => element.tagName === 'IMG' ? !element.getAttribute('src') : !element.textContent?.trim() && !element.children.length).length)
  expect(empty).toBe(0)
})

test('the not-found page loads BugHerd like every public page', async ({ page }) => {
  await page.goto('/no-such-page')
  await expect(page.locator('script[src*="bugherd.com"]')).toHaveCount(1)
})
