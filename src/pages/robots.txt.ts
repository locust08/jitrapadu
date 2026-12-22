import type { APIRoute } from 'astro'
import { getSiteSettings } from 'emdash'
import { robotsTxt } from '../content/seo'

/** Rules saved in the CMS (Settings, SEO) replace the defaults. */
export const GET: APIRoute = async ({ url }) => {
  const settings = await getSiteSettings()
  const origin = new URL(process.env.EMDASH_SITE_URL || url.origin).origin
  return new Response(robotsTxt(origin, settings.seo?.robotsTxt, settings.seo?.disallowAiTraining === true), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
