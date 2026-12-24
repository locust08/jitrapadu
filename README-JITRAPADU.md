# Jitrapadu website

Astro site with the EmDash CMS, running on Cloudflare (Workers, D1, R2). Built from the
supplied editable Figma design. The upstream template's MIT licence is kept in LICENSE.

## Run

Node.js 24 or later.

```bash
npm ci
npm run dev
```

The site is at http://localhost:4331 and the admin at http://localhost:4331/_emdash/admin.
A new local database is empty. To fill it with the approved content:

```bash
sh scripts/export-content.sh
```

then, with `npm run dev` running, open http://localhost:4331/_emdash/api/setup/dev-bypass?content=0
once (development only) and import:

```bash
npx emdash site import temp/jitrapadu.emdash --url http://localhost:4331 --analyze
```

```bash
npx emdash site import temp/jitrapadu.emdash --url http://localhost:4331 --plan sha256:PASTE_PLAN_DIGEST --confirm
```

Run `npx astro dev stop` to stop the dev server.

## Editing content

Sign in at `/_emdash/admin`.

| What | Where in the admin |
| --- | --- |
| Text, images and lists of each page | Pages → the page → entry `main` |
| Company details, footer, call-to-action defaults | Pages → Site settings |
| Header and footer links | Menus |
| Projects, partners | their own collections, ordered by "Display order"; solution pages show the 3 most recently added projects |
| Blog and CSR stories | Blog and CSR stories |
| Search title and description | the SEO panel of an entry |

Save keeps a draft; Publish makes it public at once. An empty optional field hides its
element. Lists marked "exactly N" belong to layouts that need that number of items.
Fixed interface wording (form field names, filter headings, button wording such as
"View Project") is in the code.

The contact form is switched off. BugHerd loads on every public page.

## Checks

```bash
npm run check
npm test
```

Browser tests run against a freshly seeded server:

```bash
sh scripts/test-server.sh
npx playwright test tests/e2e
```

Editing tests (publishing, drafts, roles, awkward content):

```bash
npm run test:editing
```

`tests/visual` compares screenshots with a baseline of the previous site. The baseline
images are not in Git.

## Layout of the code

| Path | Contents |
| --- | --- |
| `src/pages`, `src/components`, `src/layouts` | Astro pages and components |
| `src/scripts` | small browser scripts (menu, gallery, FAQ, motion) |
| `src/styles` | styles carried over from the approved design |
| `src/content` | content types, readers and rules |
| `scripts/seed` | the first import: collections, fields and starting content |

## Design source

| Figma design frame | Route |
| --- | --- |
| Home — 1:2064 | / |
| About Us — 14:725 | /about-us |
| Telecom Tower & Monopole — 60:618 | /solutions/telecom-tower-monopole |
| Our Factory — 75:1179 | /our-factory |

- Design file: https://www.figma.com/design/FAnfnPaXeloTTZKS5YajIW/Jitra-Padu--dev-?node-id=2-3
- Prototype: https://www.figma.com/proto/xTpPetri1XBx9CIiLoOFzX/Jitra-Padu?node-id=1-2064&page-id=2%3A3
- [Client company profile](https://drive.google.com/file/d/1OtaaEO4EoDQt45aidooLjxbnmTPXSAXF/view)
- [Website copywriting document](https://docs.google.com/document/d/13D7GQ_s-uHCLK_wcU5uR8bcUc_-38DXl2OkP_e2dNuk/edit)
- [Client structure photos](https://drive.google.com/drive/folders/1zV83pD-kEjy0L3b_8KQPNK5dAS66WzpR)

Research notes are in `docs/research/figma-jitrapadu`, reference renders in
`docs/design-references/figma-jitrapadu`.

## Previous Payload CMS

The Next.js + Payload version is in Git history. Its local database, uploads and imported
review material remain in `temp/cms/` and `temp/original-site-import/` on the original
machine (not in Git). Keep them until the client confirms nothing there is still needed.

Deployment: see [docs/CLOUDFLARE_DEPLOYMENT.md](docs/CLOUDFLARE_DEPLOYMENT.md).
