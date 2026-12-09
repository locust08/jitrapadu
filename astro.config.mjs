import { defineConfig, fontProviders } from 'astro/config'
import cloudflare from '@astrojs/cloudflare'
import node from '@astrojs/node'
import react from '@astrojs/react'
import tailwindcss from '@tailwindcss/vite'
import emdash, { local } from 'emdash/astro'
import { sqlite } from 'emdash/db'
import { d1, r2 } from '@emdash-cms/cloudflare'

// SEED_TARGET=node runs a throwaway Node + SQLite copy, used only to load the seed
// (the seed CLI cannot write to D1 or R2) before moving it across with `emdash site export`.
const seedTarget = process.env.SEED_TARGET === 'node'

export default defineConfig({
  output: 'server',
  fonts: [{ provider: fontProviders.google(), name: 'Inter', cssVariable: '--font-inter', weights: ['100 900'], styles: ['normal'], subsets: ['latin'] }],
  adapter: seedTarget ? node({ mode: 'standalone' }) : cloudflare(),
  integrations: [
    react(), // The EmDash admin is a React app. Public pages ship no React.
    emdash(seedTarget
      ? { database: sqlite({ url: 'file:./temp/seed/data.db' }), storage: local({ directory: './temp/seed/uploads', baseUrl: '/_emdash/api/media/file' }) }
      : { database: d1({ binding: 'DB' }), storage: r2({ binding: 'MEDIA' }) }),
  ],
  vite: { plugins: [tailwindcss()] },
  devToolbar: { enabled: false },
})
