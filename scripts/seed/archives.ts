import { image, page, str, text, heading } from './helpers.ts'
import { media } from './media.ts'

const banner = (file: string) => media(`sites/figma-jitrapadu/client-2026-10-29/${file}.webp`, '')

export const archives = [
  page('blog', 'Blog', [
    heading('title'),
    image('banner_all', 'Banner (all updates)'), image('banner_article', 'Banner (Article)'), image('banner_news', 'Banner (News)'), image('banner_events', 'Banner (Events)'),
    str('name_article', 'Category name (blank keeps "Article")'), str('name_news', 'Category name (blank keeps "News")'), str('name_events', 'Category name (blank keeps "Events")'),
    text('description_all'), text('description_article'), text('description_news'), text('description_events'),
    str('meta_title_article', 'Search title (Article)'), str('meta_title_news', 'Search title (News)'), str('meta_title_events', 'Search title (Events)'),
    text('meta_description_article', 'Search description (Article)'), text('meta_description_news', 'Search description (News)'), text('meta_description_events', 'Search description (Events)'),
    text('draft_note', 'Review notice (blank hides it)'),
    str('undated_label', 'Wording when a story has no date'), str('article_undated_label', 'Wording on an undated story page'),
  ], {
    title: 'Blog',
    banner_all: banner('11b64'), banner_article: banner('11b64'), banner_news: banner('7e5bc'), banner_events: banner('21654'),
    description_all: 'Explore Jitrapadu’s articles, company news and participation in industry events.',
    description_article: 'Explore practical articles covering telecommunication infrastructure, steel fabrication, smart poles, rapid deployment systems, 5G readiness and project planning.',
    description_news: 'Keep up with Jitrapadu’s latest company updates, project announcements, certifications, milestones and developments across our operations.',
    description_events: 'Discover Jitrapadu’s participation in industry events, exhibitions, technical activities and other initiatives that connect us with industry partners and the wider engineering community.',
    draft_note: 'Articles and event ideas are drafts for review. Events are not scheduled and no bookings are being taken. Images are illustrative.',
    undated_label: 'Date to be confirmed',
    article_undated_label: 'Draft editorial content · Date to be confirmed',
  }),
  page('csr', 'CSR', [
    heading('title'), image('banner'), str('intro_title'), text('intro_text'),
    str('name_education', 'Category name (blank keeps "Education")'), str('name_community', 'Category name (blank keeps "Community")'), str('name_environment', 'Category name (blank keeps "Environment")'),
    text('year_note', 'Note under the year filter (blank hides it)'),
    str('year_label', 'Wording before a story year'), str('initiative_label', 'Wording on story cards'), str('article_label', 'Wording on a story page'),
    text('article_notice', 'Review notice on story pages (blank hides it)'),
  ], {
    title: 'CSR',
    banner: banner('2b4fd'),
    intro_title: 'Corporate Social Responsibility',
    intro_text: 'Discover how Jitrapadu supports community development, safer infrastructure and a better-connected Malaysia through meaningful corporate social responsibility initiatives.',
    year_note: 'Years are generated for review. Activities and completion dates are unverified.',
    year_label: 'Illustrative year',
    initiative_label: 'Proposed initiative',
    article_label: 'Proposed initiative — draft content',
    article_notice: 'This is generated review content with an illustrative year, not a report of an actual company activity. Images are illustrative.',
  }),
]
