import { isSafeHref } from 'emdash'

/** A link typed by an editor, or nothing if it could run script. */
export const safeHref = (value?: string | null): string | undefined => value && isSafeHref(value.trim()) ? value.trim() : undefined
