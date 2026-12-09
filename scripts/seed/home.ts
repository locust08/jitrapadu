import { readFileSync } from 'node:fs'
import type { SeedModule } from './build-seed.ts'
import { file, image, int, list, page, str, text, url, heading } from './helpers.ts'
import { media } from './media.ts'

const clientPartnerLogos: { name: string; file: string }[] = JSON.parse(readFileSync(new URL('./data/partners.json', import.meta.url), 'utf8'))
const base = 'sites/figma-jitrapadu/shared/'
const strengths = [
  ['Turnkey', 'End-to-end project support.', 'c371c.png'],
  ['In-House', 'Fabricated at our Klang facility.', '6eadb.png'],
  ['Local', 'Made in Malaysia by local professionals.', '4234d.png'],
  ['Reliable', 'Built to recognised engineering standards.', '9fde5.png'],
  ['Proven', 'Experienced across telco rollout projects.', '40532.png'],
  ['Innovative', 'Driven by R&D and practical deployment needs.', 'd6f8b.png'],
]
const industries = [
  ['Telecommunications', 'We support telco network expansion with towers, poles, smart poles and rapid deployment structures.', 'e24c4.png'],
  ['Smart City & IoT', 'Our smart pole solutions support 5G, sensors, surveillance and connected urban infrastructure.', 'ce86a.png'],
  ['Utilities & Energy', 'We fabricate steel structures for lighting, utility poles, solar frames and infrastructure support.', '63599.png'],
  ['Defence & Radar', 'We provide steel tower solutions for radar, broadcast and specialised communication infrastructure.', '1fe6f.png'],
  ['Oil & Gas', 'We support custom steel fabrication needs for industrial and utility-based applications.', '89429.png'],
  ['Public Infrastructure', 'Our solutions help local councils and agencies improve connectivity in urban and rural areas.', '51338.png'],
]
const solutions = [
  ['Telecom Tower & Monopole', 'Engineered steel structures designed to support reliable telecommunications networks across diverse site conditions, load requirements and deployment needs.', '20e41.png', '/solutions/telecom-tower-monopole'],
  ['Rapid Deployment System, RDS', 'Fast-deployment infrastructure solutions designed for temporary, urgent or flexible network expansion with efficient installation and reliable structural performance.', '6a0eb.png', '/solutions/rapid-deployment-system'],
  ['Smart Pole & Lamp Pole', 'Multi-purpose pole solutions designed to support lighting, telecommunications, 5G, sensors, surveillance and modern smart city infrastructure requirements.', 'f0e6b.png', '/solutions/smart-pole-lamp-pole'],
]

export const home = page('home', 'Home', [
  file('hero_video'), image('hero_poster'), str('hero_eyebrow'), heading('hero_title'), image('hero_tower', 'Hero tower cut-out'), list('hero_copy', [text('text')]),
  str('about_eyebrow'), str('about_title'), list('about_copy', [text('text')]),
  list('strengths', [str('title'), text('text'), image('icon')]), str('about_button_label'), url('about_button_url'),
  list('solutions', [str('title'), text('description'), image('image'), str('url', 'Link')], { count: 3 }),
  image('factory_photo'), str('stat_one_label'), int('stat_one_value'), str('stat_one_suffix'),
  str('stat_two_label'), int('stat_two_from'), int('stat_two_to'), str('stat_two_unit'),
  str('factory_eyebrow'), text('factory_title'), text('factory_text'), str('factory_button_label'), url('factory_button_url'),
  str('partners_title'), text('partners_text'),
  str('industries_title'), text('industries_text'), list('industries', [str('title'), text('text'), image('image')]),
], {
  hero_video: media(base + 'background-0.mp4', ''),
  hero_poster: media(base + 'background-0.jpg', ''),
  hero_eyebrow: 'We Are The XPERTS in Telecom Steel Infrastructure',
  hero_title: 'Engineering Excellence, Powering Innovation',
  hero_tower: media(base + '16e03.png', ''),
  hero_copy: [
    { text: 'Jitrapadu Engineering Sdn Bhd delivers turnkey telecommunication infrastructure, steel tower solutions, smart poles, rapid deployment systems and custom steel fabrication for Malaysia’s growing connectivity needs.' },
    { text: 'From engineering design to in-house fabrication, deployment and project handover, we help telcos, infrastructure owners and project partners build stronger, safer and future-ready networks.' },
  ],
  about_eyebrow: 'About Us',
  about_title: 'Building the Future of Malaysia’s Connectivity',
  about_copy: [
    { text: 'Jitrapadu Engineering Sdn Bhd is a Malaysian telecommunication engineering and steel structure specialist focused on turnkey infrastructure solutions. We design, fabricate and deploy telecommunication towers, monopoles, smart poles, lamp poles, rapid deployment systems and other custom steel structures.' },
    { text: 'Our strength lies in combining engineering knowledge, in-house manufacturing and field experience to deliver safe, reliable and cost-effective infrastructure. With continuous R&D and a strong understanding of telco requirements, we support clients in building networks that are ready for 5G, smart city development, IoT and future connectivity needs.' },
  ],
  strengths: strengths.map(([title, copy, icon]) => ({ title, text: copy, icon: media(base + icon, '') })),
  about_button_label: 'Learn More',
  about_button_url: '/about-us',
  solutions: solutions.map(([title, description, picture, link]) => ({ title, description, image: media(base + picture, ''), url: link })),
  factory_photo: media(base + '21909.png', 'Jitrapadu’s steel fabrication facility in Klang'),
  stat_one_label: 'Skilled Workers', stat_one_value: 60, stat_one_suffix: '+',
  stat_two_label: 'Production Capacity per Month', stat_two_from: 350, stat_two_to: 500, stat_two_unit: 'Tons',
  factory_eyebrow: 'Our Factory',
  factory_title: 'Built locally.\nDelivered with control.',
  factory_text: 'Our in-house factory in Klang gives us better control over fabrication quality, production timelines and project delivery, from steel processing to finished structure.',
  factory_button_label: 'See Our Capability',
  factory_button_url: '/our-factory',
  partners_title: 'Trusted by Industry Partners',
  partners_text: 'Jitrapadu has worked with telecommunication providers, infrastructure owners, public sector organisations and industry partners across Malaysia and beyond.',
  industries_title: 'Industries We Serve',
  industries_text: 'Jitrapadu has worked with telecommunication providers, infrastructure owners, public sector organisations and industry partners across Malaysia and beyond.',
  industries: industries.map(([title, copy, picture]) => ({ title, text: copy, image: media(base + picture, '') })),
})

export const partners: SeedModule = {
  collection: {
    slug: 'partners',
    label: 'Partners',
    labelSingular: 'Partner',
    routable: false,
    supports: ['drafts', 'revisions'],
    fields: [
      { slug: 'title', label: 'Name', type: 'string', required: true },
      image('logo'),
      { slug: 'display_order', label: 'Display order', type: 'integer', indexed: true },
    ],
  },
  entries: clientPartnerLogos.map((partner, index) => {
    const slug = partner.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    return { id: `partner-${slug}`, slug, status: 'published', data: { title: partner.name, logo: media(partner.file, partner.name), display_order: (index + 1) * 10 } }
  }),
}
