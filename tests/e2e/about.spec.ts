import { test, expect } from '@playwright/test'

test('vision card expands with mouse and keyboard', async ({ page }) => {
  await page.goto('/about-us')
  const card = page.getByRole('button', { name: 'Our Vision' })
  await card.click()
  await expect(card).toHaveAttribute('aria-expanded', 'true')
  await card.press('Enter')
  await expect(card).toHaveAttribute('aria-expanded', 'false')
})

test('milestone arrows scroll the timeline and disable at the ends', async ({ page }) => {
  await page.goto('/about-us')
  const left = page.getByRole('button', { name: 'Scroll milestones left' })
  const right = page.getByRole('button', { name: 'Scroll milestones right' })
  await right.scrollIntoViewIfNeeded()
  await expect(left).toBeDisabled()
  await right.click()
  await expect(left).toBeEnabled()
  await page.locator('.about-milestone-track').evaluate(track => { track.scrollLeft = track.scrollWidth })
  await expect(right).toBeDisabled()
})
