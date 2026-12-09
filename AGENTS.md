# Jitrapadu website

Astro 7 + EmDash CMS on Cloudflare (Workers, D1, R2), TypeScript strict, Tailwind v4.
Read the installed package's own types and docs before using an EmDash API.

## Commands
- `npm run dev` — dev server on :4331 (`npx astro dev stop` to stop)
- `npm run check` — astro check, ESLint, build
- `npm test` — unit tests
- `sh scripts/test-server.sh && npx playwright test` — browser tests
- `npm run test:editing` — editing and role tests

## Rules
- Content comes from EmDash. No hardcoded fallback copy: a content read error is a 500.
- Optional field empty means the element is not rendered (`present()` in `src/content/rules.ts`).
- Editor text is rendered as text, never as HTML.
- Stored content never contains the hostname.
- Native `.astro` with small plain scripts; React is only there for the EmDash admin.
- Keep the approved layout, copy, motion and class names; `data-node-id` attributes are style hooks.
- The contact form stays disabled. Every public page loads BugHerd; the admin does not.
- Never commit `.env`, `EMDASH_ENCRYPTION_KEY`, tokens, databases or `.emdash` packages.
- No deploy, remote resource creation or push without explicit approval.

Setup and editing guide: `README-JITRAPADU.md`. Deployment: `docs/CLOUDFLARE_DEPLOYMENT.md`.

## Website cloning workflow
The repository began as a cloning template. `.agents/skills/clone-website/` is the canonical
skill; `.claude/commands/clone-website.md` only points to it.
