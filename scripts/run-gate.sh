#!/usr/bin/env bash
# Run one gate command when its dependencies are installed.
#   scripts/run-gate.sh <gate> <command...>
# Without node_modules the gate prints SKIPPED and passes locally; with CI set it fails closed.
set -euo pipefail
gate="$1"
shift
cd "$(dirname "$0")/.."
if [ ! -d node_modules ]; then
  echo "SKIPPED (${gate}): dependencies are not installed (run scripts/bootstrap.sh)"
  if [ -n "${CI:-}" ]; then exit 2; fi
  exit 0
fi
exec "$@"
