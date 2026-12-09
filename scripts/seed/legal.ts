import { legalContent } from '../../legacy/src/components/sites/figma-jitrapadu/legal-content.ts'
import { list, page, str, text } from './helpers.ts'

export const legal = Object.entries(legalContent).map(([key, content]) =>
  page(key.replace(/-/g, '_'), content.title, [str('title'), list('paragraphs', [text('text')])], {
    title: content.title,
    paragraphs: content.paragraphs.map(paragraph => ({ text: paragraph })),
  }))
