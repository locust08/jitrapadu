export type ImageValue = { id?: string; src?: string; alt?: string; meta?: { storageKey?: string } } | null | undefined

export const present = (value?: string | null): value is string => typeof value === 'string' && value.trim() !== ''

export const lines = (value: string): string[] => value.split(/\r?\n/)

export function telHref(display: string): string | undefined {
  const text = display.trim()
  if (!/^\+?[0-9 ()-]+$/.test(text) || !/[0-9]/.test(text)) return
  const number = text.replace(/[ ()-]/g, '')
  return `tel:${number.startsWith('0') && !number.startsWith('00') ? '+60' + number.slice(1) : number}`
}

/** Media URL for an image or file field. Never contains a hostname for uploaded media. */
export function imageSrc(value: ImageValue): string | undefined {
  if (!value) return
  if (value.src) return value.src
  const key = value.meta?.storageKey
  return key ? `/_emdash/api/media/file/${key}` : undefined
}
