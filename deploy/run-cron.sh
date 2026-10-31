#!/bin/sh
set -eu

ENV_FILE="${ANZALOTI_ENV_FILE:-/var/www/anzaloti/.env}"
APP_URL="${ANZALOTI_APP_URL:-http://127.0.0.1:3000}"

case "${1:-}" in
  /api/cron/release-expired-reservations|/api/cron/auto-complete-orders|/api/cron/check-overdue-docs|/api/cron/low-stock-alerts|/api/cron/data-retention)
    endpoint="$1"
    ;;
  *)
    echo "Unsupported Anzaloti cron endpoint." >&2
    exit 2
    ;;
esac

if [ ! -r "$ENV_FILE" ]; then
  echo "Anzaloti environment file is not readable: $ENV_FILE" >&2
  exit 1
fi

set -a
. "$ENV_FILE"
set +a
: "${CRON_SECRET:?CRON_SECRET must be set in the Anzaloti environment file}"
case "$CRON_SECRET" in
  *[!A-Za-z0-9_-]*)
    echo "CRON_SECRET must use only URL-safe base64 characters." >&2
    exit 1
    ;;
esac
if [ "${#CRON_SECRET}" -lt 32 ]; then
  echo "CRON_SECRET must contain at least 32 characters." >&2
  exit 1
fi

printf 'header = "Authorization: Bearer %s"\n' "$CRON_SECRET" |
  curl --config - --fail --silent --show-error --max-time 120 "$APP_URL$endpoint"
