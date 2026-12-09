import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testIgnore: process.env.EDITING ? [] : ['**/editing.spec.ts'],
  testMatch: '{visual,e2e}/**/*.spec.ts',
  snapshotPathTemplate: '{testDir}/visual/__screenshots__/{arg}{ext}',
  workers: 4,
  timeout: 60_000,
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' } },
  use: { baseURL: process.env.BASE_URL || 'http://localhost:4340' },
})
