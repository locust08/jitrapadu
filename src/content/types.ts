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

export interface PageData {
  site: SiteFields
  privacy_policy: LegalData
  terms_and_conditions: LegalData
  disclaimer: LegalData
}

export type PageKey = keyof PageData
export type Cta = { title?: string; text?: string; label?: string }
