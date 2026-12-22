/** Resized WebP copies of local images, made by the image endpoint (Cloudflare Images in production). */
const widths = [480, 768, 1280, 1920]
const transformable = (src: string) => src.startsWith('/') && !/\.(svg|mp4|webm|gif)$/i.test(src)

export const resized = (src: string, width: number) =>
  transformable(src) ? `/_image?href=${encodeURIComponent(src)}&w=${width}&q=80&f=webp` : src

export const srcSet = (src: string, max: number) => transformable(src)
  ? [...widths.filter(width => width < max), max].map(width => `${resized(src, width)} ${width}w`).join(', ')
  : undefined
