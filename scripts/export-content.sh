#!/bin/sh
# Build the approved content as a .emdash package: temp/jitrapadu.emdash
set -e
cd "$(dirname "$0")/.."
npx astro dev stop >/dev/null 2>&1 || true
rm -rf temp/seed temp/jitrapadu.emdash && mkdir -p temp/seed
npm run --silent seed:local > temp/seed.log 2>&1 || { tail -30 temp/seed.log; exit 1; }
npm run --silent dev:seed > temp/dev-seed.log 2>&1 &
for i in $(seq 1 60); do curl -sf -o /dev/null "http://localhost:4332/_emdash/api/setup/dev-bypass?content=0" && break; perl -e 'sleep 2'; done
npx emdash site export --url http://localhost:4332 --output temp/jitrapadu.emdash
npx astro dev stop >/dev/null 2>&1 || true
ls -lh temp/jitrapadu.emdash
