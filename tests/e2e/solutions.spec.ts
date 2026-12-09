import { test, expect } from '@playwright/test'

for (const [path, products] of [['telecom-tower-monopole', 6], ['rapid-deployment-system', 6], ['smart-pole-lamp-pole', 7]] as const) {
  test(`${path}: products, featured projects and FAQ`, async ({ page }) => {
    await page.goto(`/solutions/${path}`)
    await expect(page.locator('.tower-product')).toHaveCount(products)
    await expect(page.locator('.project-card')).toHaveCount(3)
    const second = page.locator('.tower-faq-row button').nth(1)
    await second.click()
    await expect(second).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('.tower-faq-row button').first()).toHaveAttribute('aria-expanded', 'false')
    await second.press('Enter')
    await expect(second).toHaveAttribute('aria-expanded', 'false')
  })
}

test('project gallery opens, steps, closes with Escape and returns focus', async ({ page }) => {
  await page.goto('/solutions/rapid-deployment-system')
  const open = page.getByRole('button', { name: 'View project: Kajang, Selangor' })
  await open.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading')).toHaveText('Kajang, Selangor')
  await expect(dialog.getByRole('status')).toHaveText(/^Image 1 of \d+$/)
  await page.keyboard.press('ArrowRight')
  await expect(dialog.getByRole('status')).toHaveText(/^Image 2 of \d+$/)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(open).toBeFocused()
})
