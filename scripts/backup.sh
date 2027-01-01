#!/usr/bin/env bash
set -euo pipefail

DB_NAME="${DB_NAME:-sports_portal}"
DB_USER="${DB_USER:-root}"
DB_PASSWORD="${MYSQL_ROOT_PASSWORD:-sports_portal_root}"
BACKUP_DIR="${BACKUP_DIR:-backups}"
STAMP="$(date +%Y%m%d-%H%M%S)"
OUT_FILE="${1:-${BACKUP_DIR}/${DB_NAME}-${STAMP}.sql}"

mkdir -p "$(dirname "$OUT_FILE")"

docker compose exec -T mysql \
  mysqldump -u"$DB_USER" -p"$DB_PASSWORD" \
  --set-gtid-purged=OFF --no-tablespaces --single-transaction --routines --triggers "$DB_NAME" > "$OUT_FILE"

echo "Backup written to $OUT_FILE"
