import type { SeedField } from 'emdash/seed'
import type { SeedModule } from './build-seed.ts'

const label = (slug: string) => slug.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase())
const field = (type: SeedField['type']) => (slug: string, name = label(slug)): SeedField => ({ slug, label: name, type })

export const str = field('string')
export const text = field('text')
/** A page heading: the layout has no version without it. */
export const heading = (slug: string, name = label(slug)): SeedField => ({ slug, label: name, type: 'string', required: true, validation: { minLength: 1 } })
export const url = field('url')
export const int = field('integer')
export const image = field('image')
export const file = field('file')
export const datetime = field('datetime')
export const select = (slug: string, options: string[], name = label(slug)): SeedField => ({ slug, label: name, type: 'select', validation: { options } })

/** A list editors can grow, shrink and reorder. `count` pins lists whose layout needs an exact number. */
export function list(slug: string, subFields: SeedField[], options: { label?: string; count?: number } = {}): SeedField {
  const name = options.label ?? label(slug)
  return {
    slug,
    label: options.count ? `${name} (exactly ${options.count})` : name,
    type: 'repeater',
    validation: {
      subFields: subFields.map(({ slug, label, type, validation }) => ({ slug, label, type, ...(validation?.options ? { options: validation.options } : {}) })),
      ...(options.count ? { minItems: options.count, maxItems: options.count } : {}),
    },
  }
}

// Where "preview" and "view" in the admin should open each page.
const routes: Record<string, string> = {
  site: '/', home: '/', about: '/about-us', factory: '/our-factory', portfolio: '/portfolio', blog: '/blog', csr: '/csr',
  resources: '/resources', contact: '/contact-us', privacy_policy: '/privacy-policy', terms_and_conditions: '/terms-and-conditions', disclaimer: '/disclaimer',
  solution_tower: '/solutions/telecom-tower-monopole', solution_rds: '/solutions/rapid-deployment-system', solution_smart: '/solutions/smart-pole-lamp-pole',
}

/** Wording for link previews, apart from the search title and description. */
export const socialFields = [str('social_title', 'Social sharing title (blank uses the page title)'), text('social_description', 'Social sharing description (blank uses the page description)')]

/** A fixed page: a collection holding the one published entry with slug "main". */
export function page(key: string, name: string, fields: SeedField[], data: Record<string, unknown>, options: { seo?: boolean } = {}): SeedModule {
  return {
    collection: {
      slug: `page_${key}`,
      label: name,
      labelSingular: name,
      group: 'Pages',
      urlPattern: routes[key],
      supports: ['drafts', 'revisions', 'preview', ...(options.seo === false ? [] : ['seo' as const])],
      fields: options.seo === false ? fields : [...fields, ...socialFields],
    },
    entries: [{ id: `page-${key}`, slug: 'main', status: 'published', data }],
  }
}
