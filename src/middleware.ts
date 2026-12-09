import { defineMiddleware } from 'astro:middleware'

export const onRequest = defineMiddleware(async (context, next) => {
  let response = await next()
  // Pages stream, so a content read that fails inside a component would arrive after a 200 had been
  // sent. Render the whole page first, and answer with the 500 page if any of it fails.
  if (!context.url.pathname.startsWith('/_') && response.headers.get('content-type')?.startsWith('text/html')) {
    try {
      response = new Response(await response.text(), response)
    } catch (error) {
      console.error(`[content] ${context.url.pathname} failed to render`, error)
      response = await context.rewrite('/500')
    }
  }
  // The review host must stay out of search engines. Static files get the same header from public/_headers.
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
  return response
})
