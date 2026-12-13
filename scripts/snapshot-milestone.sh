#!/usr/bin/env sh
set -eu

if [ "$#" -ne 1 ]; then
  echo "Usage: $0 <50-percent|70-percent|100-percent>" >&2
  exit 2
fi

case "$1" in
  50-percent|70-percent|100-percent) ;;
  *) echo "Invalid milestone: $1" >&2; exit 2 ;;
esac

script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
project_dir=$(CDPATH= cd -- "$script_dir/.." && pwd)
target="$project_dir/../milestones/$1"

if [ -e "$target" ]; then
  echo "Refusing to overwrite existing snapshot: $target" >&2
  exit 1
fi

mkdir -p "$(dirname -- "$target")"
mkdir "$target"
tar -C "$project_dir" --exclude='./.git' --exclude='node_modules' --exclude='*/node_modules' --exclude='.env' --exclude='*/.env' -cf - . | tar -C "$target" -xf -
chmod -R a-w "$target"
echo "Snapshot created and made read-only: $target"
