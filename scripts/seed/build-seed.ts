import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { SeedCollection, SeedContentEntry, SeedFile, SeedMenu } from 'emdash/seed'

export type SeedModule = { collection: SeedCollection; entries: SeedContentEntry[]; menus?: SeedMenu[] }

export function buildSeed(modules: SeedModule[]): SeedFile {
  return {
    version: '1',
    meta: { name: 'Jitrapadu' },
    collections: modules.map(module => module.collection),
    content: Object.fromEntries(modules.map(module => [module.collection.slug, module.entries])),
    menus: modules.flatMap(module => module.menus ?? []),
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { modules } = await import('./modules.ts')
  mkdirSync('seed', { recursive: true })
  writeFileSync('seed/jitrapadu.json', JSON.stringify(buildSeed(modules), null, 2))
  console.log(`seed/jitrapadu.json: ${modules.length} collections`)
}
