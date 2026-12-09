import { test, expect } from '@playwright/test'

test('category tabs change the URL and the list', async ({ page }) => {
  await page.goto('/blog')
  await expect(page.locator('.result-count')).toHaveText('6 stories')
  await page.getByRole('button', { name: 'Events' }).click()
  await expect(page).toHaveURL(/\/blog\/events$/)
  await expect(page.locator('.result-count')).toHaveText('2 stories in Events')
})

test('five blog posts per page, and page two shows the rest', async ({ page }) => {
  await page.goto('/blog')
  await expect(page.locator('.post-card:visible')).toHaveCount(5)
  await page.getByRole('navigation', { name: 'Archive pagination' }).getByRole('button', { name: '2' }).click()
  await expect(page.locator('.post-card:visible')).toHaveCount(1)
})

test('the CSR year filter updates the count', async ({ page }) => {
  await page.goto('/csr')
  await expect(page.locator('.post-card:visible')).toHaveCount(4)
  await page.getByRole('combobox').selectOption('2025')
  await expect(page.locator('.result-count')).toHaveText('2 stories in 2025')
  await expect(page.locator('.post-card:visible')).toHaveCount(2)
})

test('unknown stories and categories are 404', async ({ request }) => {
  for (const path of ['/news-events/nope', '/csr/nope', '/blog/nope', '/csr/inside-steel-fabrication']) {
    expect((await request.get(path)).status(), path).toBe(404)
  }
})

test('old addresses go to the same place as before', async ({ request }) => {
  const location = async (path: string) => (await request.get(path, { maxRedirects: 0 })).headers().location
  expect(await location('/news-events')).toBe('/blog')
  expect(await location('/news-events?category=News')).toBe('/blog/news')
  expect(await location('/news-events/young-minds-engineering')).toBe('/csr/young-minds-engineering')
})
