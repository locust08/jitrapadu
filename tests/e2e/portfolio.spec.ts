import { test, expect } from '@playwright/test'

test('portfolio lists all projects and each category three', async ({ page }) => {
  await page.goto('/portfolio/')
  await expect(page.getByRole('status').first()).toHaveText('9 projects')
  await page.getByRole('link', { name: 'Rapid Deployment System' }).last().click()
  await page.goto('/portfolio/rapid-deployment-system/')
  await expect(page.getByRole('status').first()).toHaveText('3 projects · Rapid Deployment System')
  await expect(page.locator('.project-card')).toHaveCount(3)
})

test('an unknown category is a 404', async ({ request }) => {
  expect((await request.get('/portfolio/nope/')).status()).toBe(404)
})

test('old ?solution= links land on the category page', async ({ page }) => {
  await page.goto('/portfolio/?solution=rapid-deployment-system')
  await expect(page).toHaveURL(/\/portfolio\/rapid-deployment-system\/$/)
})

test('mobile select navigates', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/portfolio/')
  await page.getByRole('combobox').selectOption('smart-pole-lamp-pole')
  await expect(page).toHaveURL(/\/portfolio\/smart-pole-lamp-pole\/$/)
})
