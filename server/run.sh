#!/bin/sh
set -eu
umask 077
envfile="$HOME/.config/tastybudget/csp.env"
test -f "$envfile" || { echo "Missing private configuration $envfile" >&2; exit 1; }
[ "$(stat -c '%u:%a' "$envfile")" = "$(id -u):600" ] || { echo "Use an owner-only 600 configuration file" >&2; exit 1; }
set -a
. "$envfile"
set +a
exec sh "$(dirname "$0")/sync.sh"
