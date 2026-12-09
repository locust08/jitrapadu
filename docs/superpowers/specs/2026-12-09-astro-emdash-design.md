# Jitrapadu: Astro + EmDash conversion

Status: approved 9 December 2026.

## Intent

Rebuild the website on Astro with EmDash so that editors can change the site's content online, without a developer.

Today the live site (https://jitrapadu.sites.locus-t.com) is a static export. Payload CMS runs only on a developer machine and covers a small part of the content. Most copy is hardcoded in components.

## Goals

1. Every public page renders from Astro, with the same URLs and the same look and behaviour as today.
2. Editors can change all visible text, images, videos, list entries and page titles/descriptions in the EmDash admin. A publish shows on the site without a rebuild.
3. The EmDash content is filled with exactly what the site shows today.

## Non-goals

- Adding, removing or reordering page sections, or building new pages.
- Redesign, copy changes, or fixing open BugHerd feedback.
- Switching on the contact form. It stays disabled, as today.
- Tracking and pixels, PostHog, GTM, Turnstile, email, WhatsApp.
- Making the site indexable.

## Anti-goals

- An editor can break a layout by editing normal content.
- A visible difference from today's site that nobody agreed to.
- Admin access or draft content open to the public.

## Constraints

- Client-approved design: layout, spacing, type, colour and motion stay as they are.
- Stack from the agency build standard: Astro, native components preferred, React only when necessary, Tailwind CSS v4, EmDash, Cloudflare Workers, D1, R2.
- Versions checked on 9 December 2026: Astro 7.4.14, EmDash 1.7.1, @emdash-cms/cloudflare 1.7.1.
- Review hosting stays on the `jitrapadu` Worker in Eason CF Main (see `docs/CLOUDFLARE_DEPLOYMENT.md`). `workers_dev` and `preview_urls` stay disabled.
- BugHerd script stays on every public page and never loads in the admin.
- `noindex, nofollow, noarchive` stays on the review host.

## Approaches

| Approach | Trade-off |
| --- | --- |
| 1. Keep React components inside Astro | Fastest and lowest visual risk. Visitors keep downloading page-sized React code. |
| **2. Native Astro rewrite (chosen)** | More work and a screenshot check per page. Lighter pages, follows the agency standard. |

Editing level was also chosen: content only (not section reordering, not free-form layout).

## Design

### Repository

Convert this repository in place on a feature branch. Any fix that lands on `main` meanwhile (BugHerd included) is carried into the branch, its seed and its "before" screenshots before merging. At the end, Next.js, Payload and their scripts, tests, generated types and Docker files are removed. `main` keeps the current site until the branch is merged. Update `AGENTS.md`, `README-JITRAPADU.md` and the deployment document to match.

The local Payload database in `temp/cms/` is left on disk, untouched. Everything in it is a draft, and it holds no enquiries.

### Pages and URLs

Server-rendered on Cloudflare Workers (`output: "server"`).

| URL | Notes |
| --- | --- |
| `/`, `/about-us`, `/our-factory`, `/contact-us`, `/resources` | |
| `/solutions/telecom-tower-monopole`, `/solutions/rapid-deployment-system`, `/solutions/smart-pole-lamp-pole` | The two latter share one layout. |
| `/portfolio/`, `/portfolio/{solution}/` | Keep the old `?solution=` redirect. |
| `/blog`, `/blog/articles`, `/blog/news`, `/blog/events` | |
| `/news-events`, `/news-events/{slug}`, `/csr`, `/csr/{slug}` | Keep today's legacy redirect behaviour. |
| `/privacy-policy`, `/terms-and-conditions`, `/disclaimer` | |

Unknown URLs, including unpublished posts, return 404.

### Interactive parts

Rewrite as Astro components with small plain scripts: header menus, scroll reveal, heading fold effect, count-up, FAQ accordion, project gallery dialog, portfolio filter, blog and CSR pagination and year filter, About expanders and milestone timeline, shader background.

A React island is allowed only where a plain script cannot reproduce the behaviour. None is expected.

Existing CSS files are reused. Class names stay, so styles need no rewrite.

### Content model

- **One entry per fixed page** (home, about, factory, each solution, portfolio, blog landing, CSR landing, resources, contact, each legal page), with named fields grouped by section. Repeating items are repeater fields where EmDash allows the sub-fields.
- **Projects** collection: title, location, solution, description, main image, gallery, display order. Portfolio and the "Featured Projects" sections both read it.
- **Posts** collection (blog and CSR): slug, kind, category, title, excerpt, image, body sections, publish date (optional), year (CSR), publish state. Builder-level call: newest publish date first, undated posts after them in today's order. The first post is featured. "Related" is the next three of the same kind, as today. A dated blog post shows its date; an undated one shows today's "Date to be confirmed" wording.
- **Partners** collection: name, logo, display order.
- **Site settings**: company details, phone numbers and contact people, email, address, map and directions links, footer text, default call-to-action.
- **Menus**: labels and links for header and footer. The dropdown structure itself is fixed.
- **SEO**: title, description and social image per page and post.

The "draft for review" and "illustrative" notices on blog and CSR pages become editable fields, filled with today's wording, so an editor can clear them when content is real. An empty field hides the notice.

Editable wording (builder-level call): headings, body copy, calls to action, link labels, notices, footer text including company registration and copyright. Interface wording stays in code: filter and pagination controls, result counts, empty-list messages, breadcrumbs, form field labels and screen-reader labels.

Decorative assets (background art, shader, icons, fonts, logo shapes) stay in `public/` and are not editable. Content images and videos go into the EmDash media library, stored in R2.

Layout safety: every list must lay out correctly with fewer or more items than today. Where a composition only works with a fixed number of items, the field says so and enforces it. Empty optional fields hide their element instead of leaving a gap.

### Seeding

A repeatable seed builds the schema and fills it from the content and assets in the current source. Re-running it never overwrites editor changes. Seeded entries are published, so the new site shows the same content as today. Payload drafts are not imported.

### Users

EmDash roles: Administrator for the agency, Editor for the client. The first administrator is created by a person, not by a script, immediately after each environment is first deployed. Sign-in uses passkeys, through an invite link the agency sends. The agency handles lockouts. No email service is needed.

### Errors

A content read failure returns an error page and logs the cause. There is no hardcoded fallback copy, because it would silently show stale text.

### Contact form and enquiry backend

The form stays visible and disabled with today's note. The Payload enquiry backend (storage, rate limits, SMTP, inbox) is deleted with Payload. It is not wired to the site and holds no records. Rebuilding it on EmDash is separate work; the old code stays in Git history.

### Deployment

1. Build and verify locally, with local D1 and R2.
2. Deploy only after explicit approval. This creates a D1 database and an R2 bucket in Eason CF Main and replaces the static review site at the same address.
3. Record the previous Worker version first, for rollback.

Pushing to GitHub does not deploy.

### Later move to a production domain

The client edits on the review host now, and the site moves to its own domain later. Therefore:

- Content edited on the review host is kept. It is never reset or re-seeded over.
- Provide and document a repeatable export and import of D1 content and R2 media.
- Stored content and media references do not contain the hostname.
- Passkeys are bound to the hostname, so users register again after the move.

The move itself is not part of this work.

## Verification

- Screenshots of every page before and after, at 1920, 1440 and 390 pixels wide, plus the interactive states. Differences are fixed or listed for approval.
- Automated browser tests for each interaction, the redirects and the 404.
- In the admin: edit a text field, replace an image, add and remove a list item, publish a post, unpublish it. Check each on the public page.
- An Editor account cannot manage users or schema. Signed-out visitors cannot reach drafts or the admin.
- Type check, lint and production build pass.

## Left to the builder

Field names and grouping, how page entries are split into collections, file layout, caching, image sizing, and the test tooling details.
