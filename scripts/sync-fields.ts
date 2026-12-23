// Adds the fields the seed defines and a live database lacks. Never changes or removes one.
//   node --import tsx scripts/sync-fields.ts --url https://<site>           lists them
//   node --import tsx scripts/sync-fields.ts --url https://<site> --apply   adds them
// Sign in first with `npx emdash login --url https://<site>`.
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { SeedCollection, SeedField } from 'emdash/seed'

type Request = (method: string, path: string, body?: unknown) => Promise<unknown>
type LiveField = { slug: string; validation?: { subFields?: { slug: string }[] } }

export async function syncFields(request: Request, collections: SeedCollection[], apply: boolean): Promise<string[]> {
  const added: string[] = []
  for (const collection of collections) {
    const base = `/schema/collections/${collection.slug}`
    const { item } = await request('GET', `${base}?includeFields=true`) as { item: { fields: LiveField[] } }
    for (const field of collection.fields as SeedField[]) {
      const live = item.fields.find(existing => existing.slug === field.slug)
      if (!live) {
        added.push(`${collection.slug}.${field.slug}`)
        if (apply) await request('POST', `${base}/fields`, field)
        continue
      }
      const have = live.validation?.subFields ?? []
      const missing = ((field.validation?.subFields ?? []) as { slug: string }[]).filter(sub => !have.some(existing => existing.slug === sub.slug))
      if (!missing.length) continue
      added.push(...missing.map(sub => `${collection.slug}.${field.slug}.${sub.slug}`))
      if (apply) await request('PUT', `${base}/fields/${field.slug}`, { validation: { ...live.validation, subFields: [...have, ...missing] } })
    }
  }
  return added
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const url = process.argv[process.argv.indexOf('--url') + 1]
  if (!process.argv.includes('--url') || !url) throw new Error('Pass --url https://<site>')
  const apply = process.argv.includes('--apply')
  const { createClientFromArgs } = await import('../node_modules/emdash/src/cli/client-factory.ts')
  const client = createClientFromArgs({ url } as never) as unknown as { request: Request }
  const { modules } = await import('./seed/modules.ts')
  const added = await syncFields(client.request.bind(client), modules.map(module => module.collection), apply)
  console.log(added.length ? `${apply ? 'Added' : 'Missing'}:\n  ${added.join('\n  ')}` : 'Nothing to add.')
}
