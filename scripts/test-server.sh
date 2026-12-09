#!/bin/sh
# Seed a fresh local SQLite copy and serve a production build of it on :4340 for browser tests.
set -e
cd "$(dirname "$0")/.."
npx astro dev stop >/dev/null 2>&1 || true
[ -f temp/test-server.pid ] && kill "$(cat temp/test-server.pid)" 2>/dev/null || true
rm -rf temp/seed && mkdir -p temp/seed
npm run --silent seed:local > temp/seed.log 2>&1 || { tail -30 temp/seed.log; exit 1; }
# A fresh database redirects to the setup screen until setup is marked complete (dev-only endpoint).
npm run --silent dev:seed > temp/dev-seed.log 2>&1 &
for i in $(seq 1 60); do curl -sf -o /dev/null "http://localhost:4332/_emdash/api/setup/dev-bypass?content=0" && break; perl -e 'sleep 2'; done
npx astro dev stop >/dev/null 2>&1 || true
SEED_TARGET=node npx astro build > temp/build.log 2>&1 || { tail -30 temp/build.log; exit 1; }
HOST=127.0.0.1 PORT=4340 nohup node dist/server/entry.mjs > temp/test-server.log 2>&1 &
echo $! > temp/test-server.pid
for i in $(seq 1 30); do curl -sf -o /dev/null http://localhost:4340/privacy-policy && exit 0; perl -e 'sleep 1'; done
tail -30 temp/test-server.log; exit 1
