#!/bin/sh
# Editing tests change content, so they run on a freshly seeded dev server (port 4332).
set -e
cd "$(dirname "$0")/.."
npx astro dev stop >/dev/null 2>&1 || true
rm -rf temp/seed && mkdir -p temp/seed
npm run --silent seed:local > temp/seed.log 2>&1 || { tail -30 temp/seed.log; exit 1; }
npm run --silent dev:seed > temp/dev-seed.log 2>&1 &
for i in $(seq 1 60); do curl -sf -o /dev/null "http://localhost:4332/_emdash/api/setup/dev-bypass?content=0" && break; perl -e 'sleep 2'; done
status=0
EDITING=1 BASE_URL=http://localhost:4332 npx playwright test tests/e2e/editing.spec.ts --workers=1 "$@" || status=$?
npx astro dev stop >/dev/null 2>&1 || true
exit $status
