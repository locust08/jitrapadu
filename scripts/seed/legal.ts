import { readFileSync } from 'node:fs'
import { list, page, text, heading } from './helpers.ts'

const legalContent: Record<string, { title: string; paragraphs: string[] }> = JSON.parse(readFileSync(new URL('./data/legal.json', import.meta.url), 'utf8'))

export const legal = Object.entries(legalContent).map(([key, content]) =>
  page(key.replace(/-/g, '_'), content.title, [heading('title'), list('paragraphs', [text('text')])], {
    title: content.title,
    paragraphs: content.paragraphs.map(paragraph => ({ text: paragraph })),
  }))
