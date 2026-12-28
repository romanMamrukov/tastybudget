#!/bin/sh
# Run from the CSP-approved host. Secrets and original reports stay outside the site.
set -eu
umask 077
cd "$(dirname "$0")"
: "${TB_PRIVATE_DIR:?Set an absolute directory outside the web root}"
case "$TB_PRIVATE_DIR" in /*) ;; *) echo "Use an absolute private directory" >&2; exit 1 ;; esac
mkdir -p "$TB_PRIVATE_DIR"
dir=$(realpath "$TB_PRIVATE_DIR")
case "$dir/" in "$(realpath ..)/"*) echo "Import directory must be outside the project" >&2; exit 1 ;; esac
exec 9>"$dir/import.lock"
flock -n 9 || exit 0
mode=${TB_PUBLISH:-review}
case "$mode" in
  review) ;;
  pages|d1)
    : "${TB_EXPECT:?Set TB_EXPECT to the confirmed space-separated retailer names}"
    : "${TB_MIN_ROWS:?Set TB_MIN_ROWS from a reviewed delivery}"
    ;;
  *) echo "TB_PUBLISH must be review, pages or d1" >&2; exit 1 ;;
esac
[ "$#" -eq 0 ] || { echo "Configure sync through environment variables" >&2; exit 1; }
set -- --sftp --output "$dir/lv.json" --review "$dir/review.private.json" \
  --mapping "${TB_MAPPING:-mapping.json}" --min-rows "${TB_MIN_ROWS:-1}"
set -f
for shop in ${TB_EXPECT:-}; do set -- "$@" --expect "$shop"; done
if [ "$mode" = d1 ]; then set -- "$@" --sql "$dir/publish.sql"; fi
python3 import_prices.py "$@"
case "$mode" in
  review) echo "Review only. No prices published." ;;
  pages) python3 publish_pages.py "$dir/lv.json" ;;
  d1) wrangler d1 execute tastybudget-db --remote --file "$dir/publish.sql" --yes ;;
esac
