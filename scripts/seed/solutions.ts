import { readFileSync } from 'node:fs'
import { image, list, page, str, text, heading } from './helpers.ts'
import { media } from './media.ts'

type Item = { title: string; text?: string; image: string; icon?: string; overlay?: string }
type Source = {
  hero_images: string[]; intro_image: [string, string]; main_image: [string, string]; intro_copy: string[]
  products: Item[]; steps: (Item & { icon: string })[]; applications: Item[]
  [field: string]: unknown
}
const source: Record<'tower' | 'rds' | 'smart', Source> = JSON.parse(readFileSync(new URL('./data/solutions.json', import.meta.url), 'utf8'))
const asset = (path: string, alt = '') => media(path.slice(1), alt)

const fields = [
  list('hero_images', [image('image')], { label: 'Banner images' }), heading('title'),
  str('intro_eyebrow'), text('intro_title'), image('intro_image'), list('intro_copy', [text('text')]), image('main_image'),
  str('products_title'), text('products_text'), list('products', [str('title'), text('text'), image('image'), image('overlay', 'Overlay image (optional)')]),
  str('steps_eyebrow'), text('steps_title', 'Workflow title (one line per row)'), list('steps', [str('title'), text('text'), image('icon')]),
  str('applications_title'), text('applications_text'), list('applications', [str('title'), image('image')]),
  str('featured_title'), text('featured_text'), str('featured_link_label'),
  str('faq_eyebrow', 'FAQ eyebrow'), str('faq_title', 'FAQ title'), list('faqs', [str('question'), text('answer')], { label: 'Questions' }),
  str('cta_title', 'Call-to-action title (blank uses the site default)'), text('cta_text', 'Call-to-action text (blank uses the site default)'),
]

const data = (d: Source) => ({
  ...d,
  hero_images: d.hero_images.map(path => ({ image: asset(path) })),
  intro_image: asset(...d.intro_image),
  main_image: asset(...d.main_image),
  intro_copy: d.intro_copy.map(value => ({ text: value })),
  products: d.products.map(p => ({ title: p.title, text: p.text, image: asset(p.image, p.title), ...(p.overlay ? { overlay: asset(p.overlay) } : {}) })),
  steps: d.steps.map(s => ({ title: s.title, text: s.text, icon: asset(s.icon) })),
  applications: d.applications.map(a => ({ title: a.title, image: asset(a.image) })),
})

export const solutions = [
  page('solution_tower', 'Telecom Tower & Monopole', fields, data(source.tower)),
  page('solution_rds', 'Rapid Deployment System', fields, data(source.rds)),
  page('solution_smart', 'Smart Pole & Lamp Pole', fields, data(source.smart)),
]
