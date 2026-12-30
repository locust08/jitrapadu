import type { SeedMenuItem } from 'emdash/seed'
import { image, list, page, str, text } from './helpers.ts'
import { media } from './media.ts'

const link = (label: string, url: string): SeedMenuItem => ({ type: 'custom', label, url })
const group = (label: string, url: string, children: SeedMenuItem[], cssClasses?: string): SeedMenuItem => ({ ...link(label, url), children, ...(cssClasses ? { cssClasses } : {}) })

const solutions = [
  link('Telecom Tower & Monopole', '/solutions/telecom-tower-monopole'),
  link('Rapid Deployment System', '/solutions/rapid-deployment-system'),
  link('Smart Pole & Lamp Pole', '/solutions/smart-pole-lamp-pole'),
]

export const site = {
  ...page('site', 'Site settings', [
    str('company_name'), text('tagline'), text('address'),
    list('phones', [str('name', 'Contact person (optional)'), str('number')]),
    str('email'), str('fax'), str('contacts_heading'), str('copyright_year'), str('registration', 'Company registration'), str('rights', 'Rights statement'),
    image('affiliate_logo'), str('cta_title', 'Call-to-action title'), text('cta_text', 'Call-to-action text'), str('cta_label', 'Call-to-action button'),
    str('header_button_label'), str('mobile_contact_label'), text('opening_hours', 'Opening hours (blank hides them)'),
  ], {
    company_name: 'Jitrapadu Engineering Sdn. Bhd.',
    tagline: 'Engineering Excellence,\nPowering Innovation',
    address: 'Lot 810 & 811,\nBatu 3 ½ Jalan Kapar,\n42100 Klang,\nSelangor Darul Ehsan,\nMalaysia',
    phones: [
      { number: '03-3343 5663' },
      { number: '017-7982984' },
      { name: 'Hazim', number: '+6012 728 5663' },
      { name: 'Nazree', number: '+6012 767 3631' },
    ],
    email: 'jitrapadu@jitrapadu.com',
    fax: '03-3343 5663',
    contacts_heading: 'Contacts',
    copyright_year: '2026',
    registration: '0779493A (200701021478).',
    rights: 'All rights reserved.',
    affiliate_logo: media('sites/figma-jitrapadu/shared/5607c.png', ''),
    cta_title: 'Build Stronger Network Infrastructure with Jitrapadu',
    cta_text: 'Tell us about your tower or monopole project and our team will recommend a structure that fits your site, load requirement and deployment timeline.',
    cta_label: 'Send an Enquiry',
    header_button_label: 'Send an Enquiry',
    mobile_contact_label: 'Contact Us',
  }, { seo: false }),
  menus: [
    {
      name: 'header',
      label: 'Header navigation',
      items: [
        link('About Us', '/about-us'),
        group('Our Solution', '/solutions/telecom-tower-monopole', solutions),
        link('Our Factory', '/our-factory'),
        group('Portfolio', '/portfolio', [
          link('Telecom Tower & Monopole', '/portfolio/telecom-tower-monopole'),
          link('Rapid Deployment System', '/portfolio/rapid-deployment-system'),
          link('Smart Pole & Lamp Pole', '/portfolio/smart-pole-lamp-pole'),
        ]),
        group('Resources', '/resources', [
          link('Article', '/blog/articles'), link('News', '/blog/news'), link('Events', '/blog/events'), link('CSR', '/csr'),
        ], 'resources-panel'),
      ],
    },
    {
      name: 'footer',
      label: 'Footer navigation (first group: quick links, second: solutions, third: legal)',
      items: [
        group('Quick Links', '/', [
          link('About Us', '/about-us'), link('Our Factory', '/our-factory'), link('Portfolio', '/portfolio'),
          link('Blog', '/blog'), link('CSR', '/csr'), link('Contact Us', '/contact-us'),
        ]),
        group('Our Solutions', '/', solutions),
        group('Legal', '/', [link('Disclaimer', '/disclaimer'), link('Privacy Policy', '/privacy-policy'), link('Terms & Conditions', '/terms-and-conditions')]),
      ],
    },
  ],
}
