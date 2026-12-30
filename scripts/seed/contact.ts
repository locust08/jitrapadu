import { image, list, page, str, text, url, heading } from './helpers.ts'
import { media } from './media.ts'

const options = (values: string[]) => values.map(value => ({ value }))

export const contact = page('contact', 'Contact Us', [
  heading('title'), image('banner'), str('intro_title'), text('intro_text'),
  str('form_title'), text('form_text'), list('solution_options', [str('value', 'Option')]), list('stage_options', [str('value', 'Option')]),
  str('consent_text'), text('delivery_note', 'Notice above the (disabled) send button'), str('submit_label'),
  str('details_eyebrow'), str('details_title'), str('email'),
  list('people', [str('heading'), text('numbers', 'Phone numbers (one per line)')], { label: 'Phone groups' }),
  str('address_heading'), text('address'),
  str('map_eyebrow'), str('map_title'), text('map_text'), url('directions_url'), str('directions_label'), url('map_embed_url', 'Google Maps embed address'),
], {
  title: 'Contact Us',
  banner: media('sites/figma-jitrapadu/client-2026-10-29/42a92.webp', ''),
  intro_title: 'Let’s Talk About Your Project',
  intro_text: 'Tell us what you’d like to achieve, and we’ll help you figure out the next step',
  form_title: 'Sales Enquiry Form',
  form_text: 'Tell us about your project and our team will recommend a suitable solution based on your site condition, technical requirements and deployment timeline.',
  solution_options: options(['Telecom Tower & Monopole', 'Rapid Deployment System', 'Smart Pole & Lamp Pole', 'Custom Steel Fabrication', 'Others']),
  stage_options: options(['Planning', 'Tender', 'Design', 'Fabrication', 'Deployment', 'Maintenance / Upgrade']),
  consent_text: 'I agree to be contacted by Jitrapadu Engineering regarding my enquiry.',
  delivery_note: 'Online enquiry submission will be available when the website is published. For now, please use the contact details alongside.',
  submit_label: 'Send Enquiry',
  details_eyebrow: 'Headquarters',
  details_title: 'Jitrapadu Engineering Sdn Bhd',
  email: 'jitrapadu@jitrapadu.com',
  people: [
    { heading: 'Telephone', numbers: '+603 3343 5663' },
    { heading: 'Hazim', numbers: '+6012 728 5663\n+6017 7982 984' },
    { heading: 'Nazree', numbers: '+6012 767 3631' },
  ],
  address_heading: 'Headquarters',
  address: 'Lot 810 & 811,\nBatu 3 ½ Jalan Kapar,\n42100 Klang,\nSelangor Darul Ehsan,\nMalaysia.',
  map_eyebrow: 'Our location',
  map_title: 'Find Us on the Map',
  map_text: 'Visit our location in Klang or use the map below to plan your route to Jitrapadu Engineering.',
  directions_url: 'https://www.google.com/maps/search/?api=1&query=3.0705801,101.4191679',
  directions_label: 'Get Directions',
  map_embed_url: 'https://www.google.com/maps?q=3.0705801,101.4191679&z=15&output=embed',
})
