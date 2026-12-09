import { chromium } from '@playwright/test'
const path = process.argv[2]
const b = await chromium.launch()
for (const base of ['http://localhost:4400', 'http://localhost:4340']) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  await p.goto(base + path)
  await p.waitForTimeout(800)
  console.log(base.slice(-4), await p.evaluate(() => [...document.querySelectorAll('.design-canvas > section, .design-canvas > section > *')].map(e => `${e.className.split(' ')[0] || e.tagName}:${Math.round(e.getBoundingClientRect().height)}`).join(' ')))
  await p.close()
}
await b.close()
