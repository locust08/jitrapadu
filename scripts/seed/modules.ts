import type { SeedModule } from './build-seed.ts'
import { legal } from './legal.ts'
import { site } from './site.ts'

export const modules: SeedModule[] = [site, ...legal]
