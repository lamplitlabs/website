#!/bin/sh
# Watch: every page in the live sitemap answers 200, and no link on those pages
# is dead. Prints only when there is work, and only when the set of broken
# addresses changed since the last alert. Needs sh and curl, no build.
#
# A link is dead on 404, 410, 5xx or no answer, twice in a row. Other statuses
# (403, 429, 999) are how hosts turn scripts away and do not count. With no
# network at all the script stays silent.
#
# SITE_WATCH_URL: the site to read (default https://www.lamplitlabs.com).
# SITE_WATCH_STATE: where the last alert is remembered.
set -eu

site="${SITE_WATCH_URL:-https://www.lamplitlabs.com}"
canonical="https://www.lamplitlabs.com"
control="${SITE_WATCH_CONTROL:-https://github.com}"
state_file="${SITE_WATCH_STATE:-${XDG_STATE_HOME:-$HOME/.local/state}/lamplitlabs/site-watch.broken}"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

status() {
  curl -sS -o "${2:-/dev/null}" -L -m 20 -w '%{http_code}' "$1" 2>/dev/null || true
}

dead() {
  case "$1" in
    000 | 404 | 410 | 5??) return 0 ;;
  esac
  return 1
}

# The status of $1, asked a second time before it is called dead.
checked() {
  code="$(status "$1" "${2:-}")"
  if dead "$code"; then
    sleep "${SITE_WATCH_RETRY_SECONDS:-10}"
    code="$(status "$1" "${2:-}")"
  fi
  printf '%s' "$code"
}

[ "$(status "$control")" != "000" ] || exit 0

: >"$tmp/broken"
: >"$tmp/links"

code="$(checked "$site/sitemap.xml" "$tmp/sitemap")"
if [ "$code" = "200" ]; then
  grep -o '<loc>[^<]*' "$tmp/sitemap" | sed "s|<loc>||; s|^$canonical|$site|" >"$tmp/pages" || true
  [ -s "$tmp/pages" ] || echo "$site/sitemap.xml lists no page" >>"$tmp/broken"
else
  echo "$code $site/sitemap.xml" >>"$tmp/broken"
  echo "$site/" >"$tmp/pages"
fi

while read -r page; do
  : >"$tmp/page"
  code="$(checked "$page" "$tmp/page")"
  if [ "$code" != "200" ]; then
    echo "$code $page" >>"$tmp/broken"
    continue
  fi
  # Only <a> links: preconnect and preload addresses are not pages.
  grep -o '<a [^>]*>' "$tmp/page" | grep -o ' href="http[^"#]*' |
    sed "s| href=\"||; s|&amp;|\&|g; s|^$canonical|$site|" >>"$tmp/links" || true
done <"$tmp/pages"

sort -u "$tmp/links" >"$tmp/unique"
while read -r link; do
  code="$(checked "$link")"
  if dead "$code"; then echo "$code $link" >>"$tmp/broken"; fi
done <"$tmp/unique"

if [ ! -s "$tmp/broken" ]; then
  rm -f "$state_file"
  exit 0
fi
sort -u "$tmp/broken" >"$tmp/now"
# Addresses only: a 502 that turns into a 503 is the same break.
sed 's/^[0-9]* //' "$tmp/now" >"$tmp/addresses"
if [ -f "$state_file" ] && cmp -s "$tmp/addresses" "$state_file"; then
  exit 0
fi
mkdir -p "$(dirname "$state_file")"
cp "$tmp/addresses" "$state_file"
echo "lamplitlabs live site: broken addresses (status, address; 000 = no answer)"
cat "$tmp/now"
