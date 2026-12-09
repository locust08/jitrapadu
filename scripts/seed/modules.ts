import type { SeedModule } from './build-seed.ts'
import { about } from './about.ts'
import { archives } from './archives.ts'
import { factory } from './factory.ts'
import { home, partners } from './home.ts'
import { legal } from './legal.ts'
import { portfolio } from './portfolio.ts'
import { posts } from './posts.ts'
import { projects } from './projects.ts'
import { site } from './site.ts'
import { solutions } from './solutions.ts'

export const modules: SeedModule[] = [site, home, partners, about, factory, ...solutions, projects, portfolio, ...archives, posts, ...legal]
