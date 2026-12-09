#!/bin/sh
# Production builds stream pages, so a failed content read must be checked here, not on the dev server.
# Run after `sh scripts/test-server.sh`: unpublishes entries in the throwaway database, then restores them.
cd "$(dirname "$0")/.."
status=0
for pair in "page_disclaimer /disclaimer" "page_site /"; do
  set -- $pair
  sqlite3 temp/seed/data.db "update ec_$1 set status='draft' where slug='main'"
  out=$(curl -s -m 30 -w '\n%{http_code}' "http://localhost:4340$2")
  sqlite3 temp/seed/data.db "update ec_$1 set status='published' where slug='main'"
  code=$(printf '%s' "$out" | tail -1)
  if [ "$code" = 500 ] && printf '%s' "$out" | grep -q "Something went wrong"; then echo "ok  $2 500"; else echo "FAIL $2 got $code"; status=1; fi
done
exit $status
