# Astro + EmDash Conversion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Jitrapadu site as native Astro, with all visible content editable in EmDash, looking and behaving as it does today.

**Architecture:** Server-rendered Astro on Cloudflare Workers, EmDash on D1 and R2. Each fixed page is a one-entry collection; projects, posts and partners are ordinary collections. Content is seeded into a local SQLite EmDash instance and moved to D1/R2 with `emdash site export` / `site import`, because the seed CLI cannot write to D1 or R2.

**Tech Stack:** Astro 7.4.14, EmDash 1.7.1, @emdash-cms/cloudflare 1.7.1, Tailwind CSS v4, TypeScript strict, `node --test` with tsx, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-09-astro-emdash-design.md`

## Global Constraints

- Node >= 24. Branch `feat/astro-emdash`; never commit to `main`.
- Native `.astro` components with plain scripts. A React island only where a plain script cannot reproduce behaviour. `@astrojs/react` is installed for the EmDash admin.
- Layout, spacing, type, colour, motion and copy stay as today. Existing class names stay.
- All URLs in the spec's table stay. Unknown URLs and unpublished posts return 404.
- Every public page has `<script src="https://www.bugherd.com/sidebarv2.js?apikey=jcanhtjox8irokx9xiu0vw" async>`; no admin page does.
- Review host sends `X-Robots-Tag: noindex, nofollow, noarchive`.
- `workers_dev: false`, `preview_urls: false`, account `e7c515dde995479daacd82ad79dfc3e8`, route `jitrapadu.sites.locus-t.com/*`, zone `505c3ab8007c8a0ef1c1b2b19df4a4f9`.
- No hardcoded fallback copy. A content read error returns 500 and is logged.
- The contact form stays disabled, with today's note.
- Stored content never contains the hostname.
- No deploy, remote resource creation or push without explicit approval from the user.
- Never commit `.env`, `EMDASH_ENCRYPTION_KEY`, tokens, local databases or `.emdash` export packages.
- Read the installed package's own types and docs before using an EmDash API. If one differs from this plan, follow the package and note it in the commit message.

## Review Focus

1. Editor uploads an image with a very different shape: the card or banner keeps its size and crops, never stretches. (Test in Task 11.)
2. Editor clears an optional field: the element disappears, with no empty heading, paragraph, link or broken image. (Task 3.)
3. A list is emptied or doubled (projects, partners, FAQs, steps): no broken grid, no script error. (Task 11.)
4. A very long heading or unbroken word: no horizontal scroll at 390px. (Task 11.)
5. Text containing `<`, `&` or quotes in a heading that has the fold effect: shown literally, never run as HTML. (Task 3.)

## File Structure

```
astro.config.mjs        EmDash integration; SEED_TARGET=node switches to SQLite + local files
wrangler.jsonc          Worker, DB, MEDIA, cron
src/worker.ts           EmDash worker export
src/live.config.ts      EmDash live collections
src/layouts/Base.astro  <html>, SEO, fonts, header, footer, BugHerd
src/components/         one .astro per shared piece and per page section group
src/scripts/            one browser script per interaction
src/styles/             today's CSS files, moved unchanged
src/content/            types.ts, read.ts, rules.ts
src/pages/              routes
scripts/seed/           build-seed.ts, media.ts, one module per page/collection
seed/                   jitrapadu.json (generated), assets/ (generated, git-ignored)
tests/unit/  tests/e2e/  tests/visual/
legacy/                 old Next/Payload source, reference only, deleted in Task 11
```

---

### Task 1: Visual baseline of today's site

**Files:** Create `playwright.config.ts`, `tests/visual/pages.ts`, `tests/visual/site.spec.ts`, `tests/visual/__screenshots__/`

**Interfaces:**
- Produces: `PAGES: { name: string; path: string }[]` and `STATES: { name: string; path: string; act: (page: Page) => Promise<void> }[]` in `tests/visual/pages.ts`; env `BASE_URL` selects the server.

- [ ] **Step 1:** Create the branch: `git switch -c feat/astro-emdash`. Commit the spec and this plan.
- [ ] **Step 2:** Build today's static export with `npm run build:cloudflare` and serve `temp/cloudflare-review/out` on a local port.
- [ ] **Step 3:** Add Playwright. `PAGES` lists every URL in the spec's table, with each `{solution}` and one `{slug}` per kind. `STATES`: header dropdown open, mobile menu open, FAQ item open, project gallery open, About expander open, timeline moved once, blog page 2, CSR year filtered.
- [ ] **Step 4:** `site.spec.ts` takes full-page `toHaveScreenshot` at widths 1920, 1440 and 390, with `reducedMotion: "reduce"`, videos, canvases and the map iframe masked, BugHerd requests blocked, `maxDiffPixelRatio: 0.01`.
- [ ] **Step 5:** `BASE_URL=http://localhost:<port> npx playwright test tests/visual --update-snapshots`, then run again without the flag. Expected: all pass.
- [ ] **Step 6:** Commit.

### Task 2: Astro + EmDash skeleton and seed transport proof

**Files:** Create `astro.config.mjs`, `wrangler.jsonc`, `src/worker.ts`, `src/live.config.ts`, `src/pages/index.astro`, `scripts/seed/media.ts`, `scripts/seed/build-seed.ts`, `tests/unit/seed.test.ts`. Modify `package.json`, `tsconfig.json`, `.gitignore`. Move `src/`, `next.config.ts`, Payload scripts and tests into `legacy/`.

**Interfaces:**
- Produces:
  - `media(publicPath: string, alt: string): { $media: { file: string; alt: string } }` — copies `public/<publicPath>` into `seed/assets/` under a collision-free name; throws if the source is missing.
  - `type SeedModule = { collection: SeedCollection; entries: SeedEntry[] }`
  - `buildSeed(modules: SeedModule[]): SeedFile`, written to `seed/jitrapadu.json`.
  - npm scripts: `dev`, `build`, `check` (`astro check && eslint && astro build`), `test` (`node --import tsx --test tests/unit/*.test.ts`), `seed:build`, `seed:local`, `dev:seed` (`SEED_TARGET=node astro dev`).

- [ ] **Step 1:** Write `tests/unit/seed.test.ts`: `media` throws on a missing file; two different sources with the same basename get different `file` values; `buildSeed` returns `version: "1"`.
- [ ] **Step 2:** `npm test`. Expected: FAIL, module not found.
- [ ] **Step 3:** Scaffold per the installed EmDash Cloudflare template: `output: "server"`, `d1({ binding: "DB" })`, `r2({ binding: "MEDIA" })`, `nodejs_compat`, cron `* * * * *`. No sandbox, co-editing or plugins. Under `SEED_TARGET=node` use the Node adapter with EmDash's SQLite and local storage adapters. The seed lives at `seed/jitrapadu.json` and is NOT registered in `package.json#emdash.seed`, so a deployed site starts empty. Keep Worker name, account, route and the two disabled flags from today's `wrangler.jsonc`.
- [ ] **Step 4:** Implement `media` and `buildSeed`. `npm test`: PASS.
- [ ] **Step 5 (gate):** Prove the transport with a throwaway seed holding one entry with an image field, a repeater with an image sub-field, and a menu: `npx emdash seed ... --database <local sqlite>`; run `dev:seed`; `npx emdash site export`; start `npm run dev` (local D1/R2) with an empty database; `npx emdash site import ... --analyze`, then `--plan ... --confirm`. Expected: entry published, both images served from the target, menu present. If any part fails, STOP and report to the user; do not invent another transport.
- [ ] **Step 6:** `npm run check`: PASS. Commit.

### Task 3: Content layer, shared layout and legal pages

**Files:** Create `src/content/{types,read,rules}.ts`, `src/layouts/Base.astro`, `src/components/{Header,Footer,FoldText,FigmaIcon}.astro`, `src/scripts/{header,reveal,fold-text}.ts`, `src/middleware.ts`, `src/pages/{privacy-policy,terms-and-conditions,disclaimer,404,500}.astro`, `scripts/seed/{site,legal}.ts`, `tests/unit/rules.test.ts`, `tests/e2e/shell.spec.ts`

**Interfaces:**
- Produces:
  - `getPage<K extends PageKey>(key: K): Promise<PageData[K]>` — reads `getEmDashEntry("page_<key>", "main")`; throws `ContentError` on `error` or missing entry. Sets `Astro.cache` hints at the page level.
  - `getSite(): Promise<SiteData>` — one-entry `page_site` collection (company details, contacts, address, map links, footer text, registration, copyright, default CTA) plus menus `header` and `footer`.
  - `rules.ts`: `present(value?: string | null): value is string` (false for whitespace only); `lines(value: string): string[]` (split on newline, for headings that break); `telHref(display: string): string` (leading single `0` becomes `+60`, as in `legacy/src/cms/public-model.ts`).
  - `Base.astro` props: `{ title: string; description?: string; image?: string; page: string; cta?: { title?: string; text?: string; label?: string }; withCta?: boolean }`.
  - `FoldText.astro` props: `{ text: string; href?: string }`, rendering text nodes only (no `set:html`).
  - Every page module exports a `SeedModule` for a collection `page_<key>` with one published entry of slug `main`, with `supports: ["drafts","revisions","preview","seo"]`.

- [ ] **Step 1:** `rules.test.ts`: `present("  ") === false`; `lines("a\nb")` equals `["a","b"]`; `telHref("017-7982984") === "tel:+60177982984"`; `telHref("+603 3343 5663") === "tel:+60333435663"`. `seed.test.ts`: legal titles and paragraph arrays deep-equal `legacy` `legalContent`.
- [ ] **Step 2:** `shell.spec.ts`: dropdown opens, closes on Escape and outside click; mobile menu toggles at 390px; a heading seeded as `A <b> & "c"` shows literally; a footer field saved empty leaves no empty element; BugHerd script present on `/privacy-policy`, absent on `/_emdash/admin`; `/nope` returns 404; every public response carries `X-Robots-Tag: noindex, nofollow, noarchive`; a page's title and description set in the SEO panel appear in `<head>`.
- [ ] **Step 3:** Run both. Expected: FAIL.
- [ ] **Step 4:** Move CSS from `legacy` unchanged into `src/styles/`. Port Header, Footer, FigmaIcon, PageMotion (`reveal.ts`, same selectors and delays) and FoldText. Footer contact details take the values the public site renders today.
- [ ] **Step 5:** `middleware.ts` sets the `X-Robots-Tag` header. Page and post SEO fields (`getSeoMeta`) override `Base.astro` defaults, which are today's titles and descriptions. Build site and legal seed modules and pages. `npm run seed:build && npm run seed:local`.
- [ ] **Step 6:** `npm test`, `npx playwright test tests/e2e`, and visual tests for the three legal pages. Expected: PASS. Commit.

### Tasks 4–7: One page group each

Each task follows the same five steps:

- [ ] **Step 1:** In `tests/unit/seed.test.ts`, assert the module's headings and list lengths equal those in the legacy source named below. Run `npm test`: FAIL.
- [ ] **Step 2:** Write `scripts/seed/<key>.ts` (every visible heading, paragraph, CTA, image, video and list from the source, grouped by section) and its type in `PageData`.
- [ ] **Step 3:** Write the `.astro` page and section components, plus the listed scripts, reading only from `getPage`, `getSite` and the readers. Interface wording listed in the spec stays in code.
- [ ] **Step 4:** Reseed. Run `npm test`, that page's e2e tests and visual tests at all three widths. Expected: PASS. Fix differences; list any that cannot be fixed.
- [ ] **Step 5:** Commit.

Lists become repeaters. Where a composition needs a fixed count, set `minItems` and `maxItems` to it and say so in the field label.

| Task | Page | Legacy source (under `legacy/src/components/sites/figma-jitrapadu/`) | Produces | e2e assertions |
| --- | --- | --- | --- | --- |
| 4 | `/` | `home-design.tsx`, `shared/{TrustedPartners,CountUp,ShaderFill}.tsx`, `shared/CodeComponentId_*.ts`, `partner-logos.ts` | `page_home`; `partners` collection (name, logo, display_order); `getPartners(): Promise<Partner[]>`; `ShaderFill.astro` + `shader.ts` (reuses the WGSL module unchanged); `count-up.ts` | h1 is "Engineering Excellence, Powering Innovation"; partner count equals `clientPartnerLogos.length`; logo carousel pauses on hover; counters reach their final values; no console error without WebGPU |
| 5 | `/about-us` | `about-design.tsx`, `about-fluid.css` | `page_about`; `expander.ts`; `timeline.ts` | expanders toggle with correct `aria-expanded`; timeline previous is disabled at start and next at end; certificate count matches source |
| 6 | `/our-factory` | `factory-design.tsx`, `factory-fluid.css` | `page_factory` | capability, workflow and benefit counts match source |
| 7 | three `/solutions/*` | `tower-design.tsx`, `solution-design.tsx`, `solution-data.ts`, `solution-assets.ts`, `shared/TowerFaq.tsx`, `approved-copy.ts` | `page_solution_tower`, `page_solution_rds`, `page_solution_smart`; `Faq.astro` + `faq.ts`; each product, step and application is one repeater row holding its text and image together | FAQ opens and closes by click and keyboard; product, step and application counts match source; Featured Projects section is added in Task 8 and is hidden when there are none |

Task 7's visual tests mask the Featured Projects section until Task 8.

### Task 8: Projects, portfolio and gallery

**Files:** Create `scripts/seed/{projects,portfolio}.ts`, `src/components/{ProjectCard,ProjectGallery}.astro`, `src/scripts/gallery.ts`, `src/pages/portfolio/{index,[category]}.astro`, `tests/e2e/portfolio.spec.ts`. Modify the solution pages.

**Interfaces:**
- Produces: `type SolutionSlug = "telecom-tower-monopole" | "rapid-deployment-system" | "smart-pole-lamp-pole"`; collection `projects` (title, location, solution select, description, image, gallery repeater of {image, alt}, display_order); `getProjects(solution?: SolutionSlug): Promise<Project[]>` ordered by `display_order` ascending, reading all pages of results; `page_portfolio` (banner and intro per category).

- [ ] **Step 1:** Tests: seed has 9 projects with titles equal to `legacy` `project-data.ts`; `/portfolio/` shows "9 projects"; each category shows 3; `/portfolio/nope/` is 404; `/portfolio/?solution=rapid-deployment-system` ends at `/portfolio/rapid-deployment-system/`; gallery opens, steps, closes with Escape and returns focus; mobile select navigates.
- [ ] **Step 2:** Run: FAIL. **Step 3:** Implement from `portfolio-design.tsx`, `portfolio-options.ts`, `shared/ProjectCard.tsx`, `shared/ProjectGallery.tsx`.
- [ ] **Step 4:** Run unit, e2e and visual tests for portfolio and solution pages (remove the Task 7 mask): PASS. Commit.

### Task 9: Blog and CSR posts

**Files:** Create `scripts/seed/posts.ts`, `src/pages/blog/{index,[category]}.astro`, `src/pages/news-events/{index,[slug]}.astro`, `src/pages/csr/{index,[slug]}.astro`, `src/components/PostCard.astro`, `src/scripts/archive.ts`, `tests/unit/posts.test.ts`, `tests/e2e/blog.spec.ts`

**Interfaces:**
- Produces:
  - collection `posts`: title, kind (`blog`|`csr`), category (`Article`|`News`|`Events`; blank for CSR), excerpt, image, body repeater of {heading, text}, publish_date (optional datetime), year (optional integer), display_order. `supports` includes `seo`, `drafts`, `preview`.
  - `sortPosts(posts: Post[]): Post[]` in `rules.ts` — dated first, newest first; undated after, by `display_order`.
  - `relatedPosts(posts: Post[], slug: string): Post[]` — first three others of `sortPosts`.
  - `postDateLabel(post: Post, notice: string): string` — formatted date if `publish_date`, else the editable undated wording.
  - `getPosts(kind): Promise<Post[]>`, `getPost(kind, slug): Promise<Post | null>` (null for a missing entry or wrong kind).
  - `page_blog`, `page_csr`: banners, category descriptions, and the editable notices, seeded with today's wording; empty hides the notice.

- [ ] **Step 1:** `posts.test.ts`: dated posts sort before undated, newest first; undated keep `display_order`; `relatedPosts` excludes the current slug and returns at most 3; `postDateLabel` without a date returns the notice.
- [ ] **Step 2:** `blog.spec.ts`: category tabs change URL; pagination shows 5 per blog page and 4 per CSR page; year filter updates the count; clearing the draft notice removes it; an unpublished post returns 404; a `draft` post never appears signed out.
- [ ] **Step 3:** Run: FAIL. **Step 4:** Implement from `editorial.tsx`, `editorial-data.ts`, `blog-routes.ts`, `legacy-blog-redirect.tsx`, keeping today's redirect targets exactly.
- [ ] **Step 5:** Run unit, e2e and visual tests: PASS. Commit.

### Task 10: Resources and contact

**Files:** Create `scripts/seed/{resources,contact}.ts`, `src/pages/{resources,contact-us}.astro`, `tests/e2e/contact.spec.ts`

**Interfaces:** Consumes `getPage`, `getSite`. Produces `page_resources`, `page_contact`. Contact people and numbers come from `getSite()` as a repeater of {name, numbers}.

- [ ] **Step 1:** Tests: submit button is disabled and the note "Online enquiry submission will be available when the website is published." is visible; the page makes no POST; each phone link equals `telHref` of its displayed number; map iframe present.
- [ ] **Step 2:** Run: FAIL. **Step 3:** Implement from `contact-design.tsx` and `resources-design.tsx`.
- [ ] **Step 4:** Run e2e and visual tests: PASS. Commit.

### Task 11: Editing proof, hardening and removal of the old code

**Files:** Create `tests/e2e/editing.spec.ts`. Delete `legacy/`, Docker files, unused dependencies and Next-only config. Modify `AGENTS.md`, `README-JITRAPADU.md`.

- [ ] **Step 1:** `editing.spec.ts`, signed in as Admin through the dev setup bypass, on a disposable database: edit a home heading and publish, public page shows it; save a draft, public page keeps the published text; replace a card image with a 3000×300 file, the card box keeps its size; set partners and a solution's projects to none, then double them, with no console error and no horizontal scroll; set a 80-character unbroken heading, `scrollWidth <= clientWidth` at 390px.
- [ ] **Step 2:** Run it; fix what fails in CSS or components without changing today's rendering.
- [ ] **Step 3:** Create an Editor by invite link. Check by hand: Editor can edit and publish, cannot manage users or the schema; signed-out visitors get no admin and no draft. Record the result.
- [ ] **Step 4:** Delete the old code. Keep `temp/cms/` on disk. Rewrite the docs for Astro/EmDash, keeping the licence and the Figma source table.
- [ ] **Step 5:** `npm run check && npm test && npx playwright test`: all PASS with seeded content. Commit.

### Task 12: Runbook and deployment

**Files:** Modify `docs/CLOUDFLARE_DEPLOYMENT.md`

- [ ] **Step 1:** Write the runbook with exact commands, each tried locally: first deploy; `EMDASH_ENCRYPTION_KEY` (stored in the password manager) and `EMDASH_SITE_URL=https://jitrapadu.sites.locus-t.com` set before setup; setup wizard with sample content off; site export/import; the `noindex` header; backup (D1 Time Travel, table-by-table dump, R2 copy); rollback; the later move to a production domain (export, import into an empty site, users register passkeys again).
- [ ] **Step 2:** State in the runbook: account recovery needs email. Without it, create two agency Admins, each with two passkeys, so one can re-invite an Editor.
- [ ] **Step 3:** Commit. Report to the user and STOP.
- [ ] **Step 4 (only after explicit approval):** Record the current Worker version. Deploy. The user creates the first Admin on the live host immediately. Import the content. The import is visible while it runs.
- [ ] **Step 5:** Verify on the live host: every URL returns 200, unknown returns 404, noindex header present, BugHerd loads, one edit publishes. Record versions in the runbook and commit.
