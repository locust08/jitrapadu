import { readFileSync } from 'node:fs'
import type { SeedModule } from './build-seed.ts'
import { image, list, select, str } from './helpers.ts'
import { media } from './media.ts'

type Source = { title: string; category: string; description: string; image: string; location: string; gallery?: { src: string; alt: string }[] }
const source: Source[] = JSON.parse(readFileSync(new URL('./data/projects.json', import.meta.url), 'utf8'))

export const projects: SeedModule = {
  collection: {
    slug: 'projects',
    label: 'Projects',
    labelSingular: 'Project',
    routable: false,
    supports: ['drafts', 'revisions'],
    fields: [
      { slug: 'title', label: 'Project name', type: 'string', required: true },
      str('location'),
      { ...select('solution', ['telecom-tower-monopole', 'rapid-deployment-system', 'smart-pole-lamp-pole']), required: true },
      str('description', 'Structure'),
      image('image', 'Cover image'),
      list('gallery', [image('image'), str('alt', 'Image description')], { label: 'Extra gallery images' }),
      { slug: 'display_order', label: 'Display order', type: 'integer', indexed: true },
    ],
  },
  entries: source.map((project, index) => {
    const slug = project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    return {
      id: `project-${slug}`,
      slug,
      status: 'published',
      data: {
        title: project.title,
        location: project.location,
        solution: project.category,
        description: project.description,
        image: media(project.image.slice(1), `${project.description} at ${project.title}`),
        gallery: (project.gallery ?? []).map(item => ({ image: media(item.src.slice(1), item.alt), alt: item.alt })),
        display_order: (index + 1) * 10,
      },
    }
  }),
}
