import { test, expect } from '@playwright/test'
import { telHref } from '../../src/content/rules'

test('the enquiry form stays switched off and sends nothing', async ({ page }) => {
  const posts: string[] = []
  page.on('request', request => { if (request.method() === 'POST') posts.push(request.url()) })
  await page.goto('/contact-us')
  await expect(page.getByRole('button', { name: 'Send Enquiry' })).toBeDisabled()
  await expect(page.getByText('Online enquiry submission will be available when the website is published.')).toBeVisible()
  await page.getByLabel('Full name').fill('Test')
  await page.getByLabel('Full name').press('Enter')
  expect(posts.filter(url => !url.includes('bugherd'))).toEqual([])
})

test('every phone number dials what it shows, and the map is present', async ({ page }) => {
  await page.goto('/contact-us')
  const links = page.locator('.contact-details a[href^="tel:"]')
  await expect(links).toHaveCount(4)
  for (const link of await links.all()) expect(await link.getAttribute('href')).toBe(telHref((await link.textContent())!))
  await expect(page.locator('iframe[title="Google Maps: Jitrapadu Engineering in Klang"]')).toHaveCount(1)
})

test('resources links to the three sections', async ({ page }) => {
  await page.goto('/resources')
  await expect(page.locator('.resources-index-grid a')).toHaveCount(3)
})
