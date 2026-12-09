import { defineMiddleware } from 'astro:middleware'

// The review host must stay out of search engines. Static files get the same header from public/_headers.
export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next()
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
  return response
})
