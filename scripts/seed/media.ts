import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import path from 'node:path'

const publicDir = path.resolve('public')
const assetsDir = path.resolve('seed/assets')

/** Copy a file from public/ beside the seed and return the reference EmDash uploads from. */
export function media(publicPath: string, alt: string): { $media: { file: string; alt: string } } {
  const relative = publicPath.replace(/^\/+/, '')
  const source = path.join(publicDir, relative)
  if (!existsSync(source)) throw new Error(`Seed asset not found: public/${relative}`)
  // The whole path goes into the name, so equal basenames in different folders stay distinct.
  const name = relative.replace(/^sites\/figma-jitrapadu\//, '').replace(/[\\/]+/g, '--')
  mkdirSync(assetsDir, { recursive: true })
  copyFileSync(source, path.join(assetsDir, name))
  return { $media: { file: `assets/${name}`, alt } }
}
