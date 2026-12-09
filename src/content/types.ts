import type { ContentSeo } from 'emdash'
import type { ImageValue } from './rules'

export type Seo = { seo?: ContentSeo }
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

export interface PageData {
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
