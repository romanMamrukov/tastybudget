#!/bin/sh
# Run only from a trusted host with CSP access. No secrets in command arguments.
set -eu
umask 077
cd "$(dirname "$0")"
: "${TB_PRIVATE_DIR:?Set an absolute directory outside the web root}"
case "$TB_PRIVATE_DIR" in /*) ;; *) echo "Use an absolute private directory" >&2; exit 1 ;; esac
mkdir -p "$TB_PRIVATE_DIR"
exec 9>"$TB_PRIVATE_DIR/import.lock"
flock -n 9 || exit 0
python3 import_prices.py --sftp --output "$TB_PRIVATE_DIR/lv.json" \
  --sql "$TB_PRIVATE_DIR/publish.sql" "$@"
wrangler d1 execute tastybudget-db --remote --file "$TB_PRIVATE_DIR/publish.sql" --yes
