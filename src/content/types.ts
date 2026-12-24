import type { ContentSeo } from 'emdash'
import type { ImageValue } from './rules'

export type Social = { social_title?: string; social_description?: string }
export type Seo = Social & { seo?: ContentSeo }
export type LegalData = Seo & { title: string; paragraphs?: { text: string }[] }

export type SiteFields = {
  company_name: string
  tagline?: string
  address?: string
  phones?: { name?: string; number: string }[]
  email?: string
  fax?: string
  contacts_heading?: string
  copyright_year?: string
  registration?: string
  rights?: string
  affiliate_logo?: ImageValue
  cta_title?: string
  cta_text?: string
  cta_label?: string
  header_button_label?: string
  mobile_contact_label?: string
  opening_hours?: string
}

export type NavItem = { label: string; url: string; cssClasses?: string; children: NavItem[] }
export type SiteData = SiteFields & { header: NavItem[]; footer: NavItem[] }

export type Rows<T> = T[] | undefined
export type HomeData = Seo & {
  hero_video?: ImageValue; hero_poster?: ImageValue; hero_eyebrow?: string; hero_title: string; hero_tower?: ImageValue; hero_copy: Rows<{ text?: string }>
  about_eyebrow?: string; about_title?: string; about_copy: Rows<{ text?: string }>
  strengths: Rows<{ title?: string; text?: string; icon?: ImageValue }>; about_button_label?: string; about_button_url?: string
  solutions: Rows<{ title?: string; description?: string; image?: ImageValue; url?: string }>
  factory_photo?: ImageValue; stat_one_label?: string; stat_one_value?: number; stat_one_suffix?: string
  stat_two_label?: string; stat_two_from?: number; stat_two_to?: number; stat_two_unit?: string
  factory_eyebrow?: string; factory_title?: string; factory_text?: string; factory_button_label?: string; factory_button_url?: string
  partners_title?: string; partners_text?: string
  industries_title?: string; industries_text?: string; industries: Rows<{ title?: string; text?: string; image?: ImageValue }>
}
export type Partner = { title: string; logo?: ImageValue & { width?: number; height?: number } }

export type Card = { title?: string; text?: string; image?: ImageValue; icon?: ImageValue }
export type AboutData = Seo & {
  hero_image?: ImageValue; hero_title: string
  intro_eyebrow?: string; intro_title?: string; intro_copy: Rows<{ text?: string }>; intro_photo_main?: ImageValue; intro_photo_side?: ImageValue; intro_closing?: string
  purpose: Rows<Card>; values_title?: string; values: Rows<Card>
  team_eyebrow?: string; team_title?: string; team_copy?: string; team_photos: Rows<{ image?: ImageValue }>
  cert_eyebrow?: string; cert_title?: string; cert_text?: string; certificates: Rows<{ title?: string; image?: ImageValue }>
  achievements_title?: string; achievements_text?: string; achievements: Rows<{ title?: string; text?: string }>
  milestones_eyebrow?: string; milestones_title?: string; milestones: Rows<{ year?: string; text?: string; image?: ImageValue }>
}

export type Stat = { from?: number; to?: number; suffix?: string; unit?: string; label?: string }
export type FactoryData = Seo & {
  hero_image_one?: ImageValue; hero_image_two?: ImageValue; hero_title: string
  intro_eyebrow?: string; intro_title?: string; intro_copy: Rows<{ text?: string }>; intro_cards: Rows<Card>
  production_image?: ImageValue; production_title?: string; production_text?: string; stats: Rows<Stat>
  manufacturing_title?: string; manufacturing_text?: string; capabilities: Rows<Card>
  workflow_eyebrow?: string; workflow_title?: string; workflow: Rows<Card>
  quality_image?: ImageValue; quality_title?: string; quality_text?: string
  benefits_title?: string; benefits: Rows<Card>
}

export type SolutionSlug = 'telecom-tower-monopole' | 'rapid-deployment-system' | 'smart-pole-lamp-pole'
export type Project = {
  slug: string; createdAt: Date; display_order?: number; title: string; location?: string; solution: SolutionSlug; description?: string
  image?: ImageValue; gallery?: { image?: ImageValue; alt?: string }[]
}
export type SolutionData = Seo & {
  hero_images: Rows<{ image?: ImageValue }>; title: string
  intro_eyebrow?: string; intro_title?: string; intro_image?: ImageValue; intro_copy: Rows<{ text?: string }>; main_image?: ImageValue
  products_title?: string; products_text?: string; products: Rows<{ title?: string; text?: string; image?: ImageValue; overlay?: ImageValue }>
  steps_eyebrow?: string; steps_title?: string; steps: Rows<Card>
  applications_title?: string; applications_text?: string; applications: Rows<Card>
  featured_title?: string; featured_text?: string; featured_link_label?: string
  faq_eyebrow?: string; faq_title?: string; faqs: Rows<{ question?: string; answer?: string }>
  cta_title?: string; cta_text?: string
}

export type PortfolioData = Seo & {
  title: string; banner?: ImageValue; intro_title?: string; intro_text?: string
  categories: Rows<{ solution: SolutionSlug; banner?: ImageValue; name?: string; description?: string; meta_title?: string; meta_description?: string }>
  cta_title?: string; cta_text?: string; cta_label?: string
}

export type PostKind = 'blog' | 'csr'
export type Post = Seo & {
  slug: string; title: string; kind: PostKind; category?: string; excerpt?: string; image?: ImageValue
  body?: { heading?: string; text?: string }[]; publish_date?: string; year?: number; display_order?: number
  csr_category?: string
  sample_content?: boolean
  sources?: { title?: string; url?: string }[]
  /** Set by EmDash: authors credited in the admin, and the last save. */
  bylines?: { byline: { displayName: string } }[]; updatedAt?: Date | string
}
export type BlogData = Seo & {
  title: string
  banner_all?: ImageValue; banner_article?: ImageValue; banner_news?: ImageValue; banner_events?: ImageValue
  description_all?: string; description_article?: string; description_news?: string; description_events?: string
  meta_title_article?: string; meta_title_news?: string; meta_title_events?: string
  meta_description_article?: string; meta_description_news?: string; meta_description_events?: string
  name_article?: string; name_news?: string; name_events?: string
  draft_note?: string; undated_label?: string; article_undated_label?: string
}
export type CsrData = Seo & {
  title: string; banner?: ImageValue; intro_title?: string; intro_text?: string; year_note?: string
  name_education?: string; name_community?: string; name_environment?: string
  year_label?: string; initiative_label?: string; article_label?: string; article_notice?: string
}

export type ResourcesData = Seo & { eyebrow?: string; title: string; intro_title?: string; intro_text?: string; cards: Rows<{ title?: string; text?: string; url?: string }> }
export type ContactData = Seo & {
  title: string; banner?: ImageValue; intro_title?: string; intro_text?: string
  form_title?: string; form_text?: string; solution_options: Rows<{ value?: string }>; stage_options: Rows<{ value?: string }>
  consent_text?: string; delivery_note?: string; submit_label?: string
  details_eyebrow?: string; details_title?: string; email?: string; people: Rows<{ heading?: string; numbers?: string }>
  address_heading?: string; address?: string
  map_eyebrow?: string; map_title?: string; map_text?: string; directions_url?: string; directions_label?: string; map_embed_url?: string
}

export interface PageData {
  resources: ResourcesData
  contact: ContactData
  blog: BlogData
  csr: CsrData
  portfolio: PortfolioData
  solution_tower: SolutionData
  solution_rds: SolutionData
  solution_smart: SolutionData
  factory: FactoryData
  about: AboutData
  home: HomeData
  site: SiteFields
  privacy_policy: LegalData
  terms_and_conditions: LegalData
  disclaimer: LegalData
}

export type PageKey = keyof PageData
export type Cta = { title?: string; text?: string; label?: string }
