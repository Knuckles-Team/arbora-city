#!/usr/bin/env bash
# One-command contributor setup from a fresh clone. Idempotent and non-interactive.
#
#   scripts/bootstrap.sh
#
# Installs the locked dependencies with pnpm and the pre-commit and pre-push git hooks.
# Set BOOTSTRAP_SKIP_HOOKS=1 to skip the hook install.
set -euo pipefail

cd "$(dirname "$0")/.."
log() { printf 'bootstrap: %s\n' "$*"; }

command -v pnpm >/dev/null 2>&1 || { echo "bootstrap: pnpm is required (corepack enable)" >&2; exit 2; }
log "pnpm install --frozen-lockfile"
pnpm install --frozen-lockfile

if [ -z "${BOOTSTRAP_SKIP_HOOKS:-}" ]; then
  log "installing pre-commit and pre-push hooks"
  uvx pre-commit install --config .config/pre-commit.yaml --hook-type pre-commit --hook-type pre-push >/dev/null
fi
log "done. Gate command: uvx pre-commit run --config .config/pre-commit.yaml --all-files"
