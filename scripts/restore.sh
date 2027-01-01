#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: $0 <backup-file.sql>" >&2
  exit 1
fi

IN_FILE="$1"
if [ ! -f "$IN_FILE" ]; then
  echo "Backup file not found: $IN_FILE" >&2
  exit 1
fi

DB_NAME="${DB_NAME:-sports_portal}"
DB_USER="${DB_USER:-root}"
DB_PASSWORD="${MYSQL_ROOT_PASSWORD:-sports_portal_root}"

docker compose exec -T mysql \
  mysql -u"$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < "$IN_FILE"

echo "Restored $DB_NAME from $IN_FILE"
