import { image, list, page, select, str, text, heading } from './helpers.ts'
import { media } from './media.ts'

export const portfolio = page('portfolio', 'Portfolio', [
  heading('title'), image('banner', 'Banner (all projects)'), str('intro_title'), text('intro_text'),
  list('categories', [select('solution', ['telecom-tower-monopole', 'rapid-deployment-system', 'smart-pole-lamp-pole']), str('name', 'Category name (blank keeps the usual name)'), image('banner'), text('description', 'Short description'), str('meta_title', 'Search title'), text('meta_description', 'Search description')], { label: 'Category banners and descriptions', count: 3 }),
  str('cta_title', 'Call-to-action title'), text('cta_text', 'Call-to-action text'), str('cta_label', 'Call-to-action button'),
], {
  title: 'Portfolio',
  banner: media('sites/figma-jitrapadu/client-2026-10-29/389f6.webp', ''),
  intro_title: "Proven Projects Across Telecom, Smart Infrastructure and Custom Steel Solutions",
  intro_text: "Jitrapadu has supported a wide range of infrastructure projects across Malaysia and selected regional markets. Our portfolio reflects our experience in tower fabrication, smart pole deployment, rapid deployment systems and customised steel structures for both telco and non-telco industries.",
  categories: [
    { solution: "telecom-tower-monopole", banner: media('sites/figma-jitrapadu/client-2026-10-29/389f6.webp', ''), description: "Explore selected tower and monopole projects that show our ability to deliver reliable structures for different heights, locations, load requirements and site conditions." },
    { solution: "rapid-deployment-system", banner: media('sites/figma-jitrapadu/client-2026-10-29/05d84.webp', ''), description: "See selected RDS projects that demonstrate faster deployment, practical foundation design and flexible telco infrastructure setup." },
    { solution: "smart-pole-lamp-pole", banner: media('sites/figma-jitrapadu/client-2026-10-29/b5166.webp', ''), description: "Explore selected Smart Pole and Lamp Pole deployments that show how Jitrapadu supports urban connectivity with compact, practical and future-ready structures." },
  ],
  cta_title: "Looking for a Similar Solution?",
  cta_text: "Share your project scope with us and we will help recommend a suitable structure, fabrication method and deployment approach.",
  cta_label: "Discuss Your Project",
})
