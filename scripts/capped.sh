#!/usr/bin/env bash
# Run one command at low priority on at most two CPU cores, so a software-rendering browser does not starve a shared host.
# Usage: scripts/capped.sh pnpm run test:golden
# CITY_CPUS (default 0,1) is the core list. Without `taskset` or with an unusable list the command still runs at low priority.
# spec: CITY-PACKAGE-R014.2
set -euo pipefail
cpus="${CITY_CPUS:-0,1}"
if command -v taskset >/dev/null 2>&1 && taskset -c "$cpus" true 2>/dev/null; then
  exec nice -n 15 taskset -c "$cpus" "$@"
fi
exec nice -n 15 "$@"
