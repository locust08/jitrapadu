import { defineMiddleware } from 'astro:middleware'
import { isReviewHost, normalizedPath, withHeader } from './content/seo'

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname, search, hostname } = context.url
  const system = pathname.startsWith('/_')
  const read = context.request.method === 'GET' || context.request.method === 'HEAD'
  // One address per page: no trailing slash.
  if (!system && read && pathname !== normalizedPath(pathname)) return context.redirect(normalizedPath(pathname) + search, 308)
  // EmDash's per-collection sitemaps build story URLs that redirect; /sitemap.xml replaces them.
  let response = /^\/sitemap-.+\.xml$/.test(pathname) ? new Response('Not found', { status: 404 }) : await next()
  // Pages stream, so a content read that fails inside a component would arrive after a 200 had been
  // sent. Render the whole page first, and answer with the 500 page if any of it fails.
  if (!system && response.headers.get('content-type')?.startsWith('text/html')) {
    try {
      response = new Response(await response.text(), response)
    } catch (error) {
      console.error(`[content] ${pathname} failed to render`, error)
      response = await context.rewrite('/500')
    }
  }
  if (!system && read && response.status === 404 && pathname !== pathname.toLowerCase()) {
    return context.redirect(normalizedPath(pathname).toLowerCase() + search, 308)
  }
  // The review host, the admin and previews stay out of search engines. Static files: public/_headers.
  if (system || isReviewHost(hostname) || context.url.searchParams.has('_preview')) {
    response = withHeader(response, 'X-Robots-Tag', 'noindex, nofollow, noarchive')
  }
  return response
})
