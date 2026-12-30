# Deployment runbook

Site: https://jitrapadu.sites.locus-t.com (review host, not indexed by search engines).

Pushing to GitHub does not deploy.

The Astro + EmDash version was first deployed on 9 December 2026 (Worker version
`60227df5-9833-459f-a737-2a8399785017`) and the content package was imported the same day.
The previous static release was Worker version `764242a0-0a57-4a2b-9f1b-fcda14ee727c`.

## Hosting facts

- Cloudflare account `e7c515dde995479daacd82ad79dfc3e8` (Eason CF Main), Worker `jitrapadu`.
- Route `jitrapadu.sites.locus-t.com/*` in the `digitalbee.ai` SaaS provider zone
  (`505c3ab8007c8a0ef1c1b2b19df4a4f9`). The DNS zone `locus-t.com` is in another account;
  the record is a DNS-only CNAME to `fallback.digitalbee.ai`, with a Cloudflare for SaaS
  custom hostname and certificate in Eason CF Main.
- `workers_dev` and `preview_urls` stay `false`.
- Data: D1 database `jitrapadu-cms` (id in `wrangler.jsonc`), R2 bucket `jitrapadu-media`. The Astro adapter also
  binds a KV namespace (`SESSION`) and Cloudflare Images (`IMAGES`).
- A cron trigger runs every minute for EmDash scheduled publishing.
- The server bundle is about 5.4 MB compressed, so the account needs the **Workers Paid**
  plan (the free plan stops at 3 MB).

## Before the first deploy

1. Note the version that is live now, for rollback:

   ```bash
   npx wrangler deployments list
   ```

2. Check the build and the tests:

   ```bash
   npm ci
   npm run check
   npm test
   ```

3. Generate the encryption key once and store it in the password manager. Losing it
   means stored secrets cannot be read.

   ```bash
   npx emdash secrets generate
   ```

4. Build the content package (`temp/jitrapadu.emdash`, about 300 MB):

   ```bash
   sh scripts/export-content.sh
   ```

## First deploy

1. Create the storage:

   ```bash
   npx wrangler d1 create jitrapadu-cms
   npx wrangler r2 bucket create jitrapadu-media
   ```

   Add the printed `database_id` to the `d1_databases` entry in `wrangler.jsonc`.

2. Set the two secrets **before** anyone opens the setup screen:

   ```bash
   npx wrangler secret put EMDASH_ENCRYPTION_KEY
   npx wrangler secret put EMDASH_SITE_URL
   ```

   `EMDASH_SITE_URL` is `https://jitrapadu.sites.locus-t.com`. Passkeys are tied to it.

3. Deploy:

   ```bash
   npm run build
   npx wrangler deploy
   ```

4. **Immediately** open https://jitrapadu.sites.locus-t.com/_emdash/admin and create the
   first Admin. Until this is done, whoever opens that page first becomes the Admin.
   Turn sample content **off** in the setup wizard: the import needs an empty site.

5. Import the content. The pages fill in while the import runs.

   ```bash
   npx emdash login --url https://jitrapadu.sites.locus-t.com
   npx emdash site import temp/jitrapadu.emdash --url https://jitrapadu.sites.locus-t.com --analyze
   ```

   Check that `blockers` is empty, then confirm with the printed `planDigest`:

   ```bash
   npx emdash site import temp/jitrapadu.emdash --url https://jitrapadu.sites.locus-t.com --plan sha256:PASTE_PLAN_DIGEST --confirm
   ```

   If it stops part-way, use `npx emdash site import status|resume <operation-id>`.

   `login` prints a code to approve at `/_emdash/admin/device` in the signed-in browser.
   Over the custom hostname the upload of the 300 MB package drops some files (`fetch failed`);
   rerunning `--analyze` resumes where it stopped. On 9 December it took three runs.

6. Verify: every page returns 200, an unknown address returns 404, responses carry
   `X-Robots-Tag: noindex, nofollow, noarchive`, BugHerd loads, and one edit publishes.

## Accounts

- Sign-in is by passkey. New users are added with an invite link, which an Admin can copy
  and send by hand while no email service is configured.
- **Account recovery needs email.** Until email is set up, create two agency Admins, each
  with two passkeys, so one of them can always re-invite another user.
- Give the client the **Editor** role. Editors can edit and publish content; they cannot
  manage users or change collections.

## Later releases

```bash
npm run check
npm test
npx wrangler deploy
```

Content lives in D1 and R2, so a release does not touch it. Files in `scripts/seed/` only
describe the first import; editing them afterwards changes nothing on the live site. A new
editable field has to be added in the admin (or with `npx emdash schema`) as well as in code.

## Backup

Full backup, content and media together:

```bash
npx emdash site export --url https://jitrapadu.sites.locus-t.com --output temp/backup.emdash
```

Database only. D1 keeps a point-in-time history:

```bash
npx wrangler d1 time-travel info jitrapadu-cms
```

For a SQL copy, name the tables (a plain export fails on the search index tables). In zsh:

```bash
Q="select name from sqlite_master where type='table' and name not like 'sqlite_%' and name not like '_cf_%' and name not like '%_fts%'"
TABLES=$(npx wrangler d1 execute jitrapadu-cms --remote --json --command "$Q" | node -e 'const r=JSON.parse(require("fs").readFileSync(0));console.log(r[0].results.map(x=>"--table "+x.name).join(" "))')
npx wrangler d1 export jitrapadu-cms --remote --output temp/backup.sql ${=TABLES}
```

The dump holds user records. Keep it out of Git and shared folders.

## Rollback

```bash
npx wrangler rollback <version-id>
```

Rolling back to the version noted before the first deploy restores the old static site.
D1 and R2 are left as they are. To restore data, use `wrangler d1 time-travel restore`.

## Production Worker

Created 30 December 2026 (first version `0710be19-9594-4289-af1c-ef1571503e0e`). It is the
`production` environment in `wrangler.jsonc`:

- Worker `jitrapadu-production`, D1 `jitrapadu-cms-production`, R2 `jitrapadu-media-production`,
  KV `jitrapadu-production-session`.
- Routes `jitrapadu.com/*` and `www.jitrapadu.com/*` in the `digitalbee.ai` SaaS zone. They
  carry traffic only after both names exist as Cloudflare for SaaS custom hostnames and the
  client points DNS at `fallback.digitalbee.ai`.
- Until then the site is at https://jitrapadu-production.easondev.workers.dev, which sends
  `noindex` (`isReviewHost`). `EMDASH_SITE_URL` is set to that address, so passkeys made now
  belong to it.

Build and deploy:

```bash
CLOUDFLARE_ENV=production npm run build
CLOUDFLARE_ENV=production npx wrangler deploy
```

A build without `CLOUDFLARE_ENV` targets the review Worker. Secrets are per Worker: add
`--name jitrapadu-production` to `wrangler secret put`.

At cutover: set `EMDASH_SITE_URL` to the public address, set `workers_dev` to `false`, deploy,
and have every user register a passkey again.

## Moving to the production domain

1. `npx emdash site export` from the review site.
2. Deploy a second Worker with its own D1, R2, secrets and route, with
   `EMDASH_SITE_URL` set to the new address.
3. Create the first Admin, then `site import` into the empty site.
4. Users register their passkeys again: passkeys do not move between domains.
5. Indexing turns on by itself: only `*.sites.locus-t.com` and local hosts send `noindex`
   (`isReviewHost` in `src/content/seo.ts`, host rule in `public/_headers`). Before launch,
   confirm or unpublish the event and CSR stories, decide the AI-training crawler policy
   (admin, Settings, SEO), and submit `/sitemap.xml` to Search Console and Bing.

## History

- Previous static release: Worker `jitrapadu`, application source
  `901e0b907229a0f5ad48ed65d272be9ce422926b`, migrated 11 November 2026 (version
  `1b402055-dad7-43d5-9d39-0c24dce0566a`), approved update 12 November 2026.
- Sites hosted the review address from 3 to 11 November 2026. The project
  (`appgprj_6ae940d67ad4819190013fa9d20fb7de`) is retained but serves nothing.
- The workers.dev address `jitrapadu.easondev.workers.dev` is disabled.

## Search and images

- Pages resize images through `/_image` (Cloudflare Images binding `IMAGES`, added by the Astro
  adapter). Past the monthly transformation quota, CMS images are served at original size.
- `/robots.txt` and `/sitemap.xml` come from `src/pages/`. Robots text saved in the CMS
  replaces the default rules.
- Public addresses have no trailing slash. Canonical URLs use `EMDASH_SITE_URL`.

## Adding new CMS fields to a live site

The seed only fills an empty database. After deploying code that defines new fields:

```bash
npx emdash login --url https://jitrapadu.sites.locus-t.com
node --import tsx scripts/sync-fields.ts --url https://jitrapadu.sites.locus-t.com
node --import tsx scripts/sync-fields.ts --url https://jitrapadu.sites.locus-t.com --apply
```

The first run lists what is missing. `--apply` only adds; it never changes or removes a field.
Pages work before the fields exist.

For the category and "Pages" fixes, after the fields are added, run once (same dry run, then `--apply`):

```bash
node --import tsx scripts/fix-editor-feedback.ts --url https://jitrapadu.sites.locus-t.com
```
