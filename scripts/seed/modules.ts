import type { SeedModule } from './build-seed.ts'
import { about } from './about.ts'
import { home, partners } from './home.ts'
import { legal } from './legal.ts'
import { site } from './site.ts'

export const modules: SeedModule[] = [site, home, partners, about, ...legal]
