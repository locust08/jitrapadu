import { list, page, str, text, heading } from './helpers.ts'

export const resources = page('resources', 'Resources', [
  str('eyebrow'), heading('title'), text('intro_title'), text('intro_text'),
  list('cards', [str('title'), text('text'), str('url', 'Link')]),
], {
  eyebrow: 'Resources',
  title: 'Resources',
  intro_title: "Insights, Updates and Community Initiatives",
  intro_text: "Stay updated with Jitrapadu’s latest industry insights, company news, project highlights and community initiatives as we continue supporting Malaysia’s telecommunication infrastructure growth.",
  cards: [
    { title: "Blog", text: "Read practical articles on telecommunication infrastructure, steel fabrication, smart poles, rapid deployment systems, 5G readiness and project planning.", url: "/blog" },
    { title: "News & Events", text: "Follow our latest company updates, project announcements, industry participation, certifications and milestone achievements.", url: "/blog/news" },
    { title: "CSR", text: "Discover how Jitrapadu supports community development, safer infrastructure and a better-connected Malaysia through meaningful corporate social responsibility initiatives.", url: "/csr" },
  ],
})
