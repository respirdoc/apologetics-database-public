#!/usr/bin/env bash
# Create a dated zip of the current committed tree (Markdown source of record).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "This script must be run from a git clone of the Apologetics Database." >&2
  exit 1
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Warning: uncommitted local changes will not be included. Commit or stash first if you want them in the zip." >&2
fi

STAMP="$(date +%Y-%m-%d)"
DEST="${BACKUP_DIR:-$HOME/Documents/apologetics-database-backups}"
mkdir -p "$DEST"
OUT="$DEST/apologetics-database-$STAMP.zip"
git archive --format=zip --prefix="apologetics-database-$STAMP/" -o "$OUT" HEAD
echo "Backup written to $OUT"
