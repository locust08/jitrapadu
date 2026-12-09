import { test, expect } from '@playwright/test'
import { PAGES, STATES, WIDTHS, open, masks } from './pages'

for (const width of WIDTHS) {
  for (const { name, path } of PAGES) {
    test(`${name} @${width}`, async ({ page }) => {
      const response = await open(page, path, width)
      expect(response?.status()).toBe(200)
      await expect(page).toHaveScreenshot(`${name}-${width}.png`, { fullPage: true, mask: masks(page) })
    })
  }
  for (const state of STATES.filter(s => !s.widths || s.widths.includes(width))) {
    test(`state ${state.name} @${width}`, async ({ page }) => {
      await open(page, state.path, width)
      await state.act(page)
      await page.waitForTimeout(400)
      await expect(page).toHaveScreenshot(`state-${state.name}-${width}.png`, { mask: masks(page) })
    })
  }
}
