#!/usr/bin/env bash
# Import the city paths of overstory with their history (CITY-PACKAGE-R002.1).
#
#   scripts/extract-from-overstory.sh <overstory-clone-url> [target-repository]
#
# Runs once. It clones overstory into a scratch directory, never a shared
# checkout, and runs `git filter-repo` in three passes: keep the city paths,
# drop generated files and host-only tests, rename to this repository's layout.
# It stops while the result tracks a GLB, then merges the filtered history into
# the target with `git merge --allow-unrelated-histories`.
set -euo pipefail

source_url="${1:?usage: extract-from-overstory.sh <overstory-clone-url> [target-repository]}"
target="$(cd "${2:-.}" && pwd)"
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT

git clone --quiet "$source_url" "$scratch/overstory"
cd "$scratch/overstory"

# Pass 1: keep only the city paths.
git filter-repo --force \
  --path src/apps/city/core/ \
  --path src/apps/city/__tests__/ \
  --path src/apps/city/schemas.ts \
  --path src/apps/city/city.css \
  --path src/lib/scene3d/ \
  --path scripts/asset-kit/ \
  --path specs/arbora-city/ \
  --path e2e/city-production-world.browser.ts \
  --path e2e/city-production-world.config.ts \
  --path e2e/city-sandbox.browser.ts \
  --path e2e/city-sandbox.config.ts

# Pass 2: drop generated GLB files and the tests of the host page shell.
git filter-repo --force --invert-paths \
  --path-glob '*.glb' \
  --path src/apps/city/__tests__/CityPage.test.tsx \
  --path src/apps/city/__tests__/webmcp.test.ts \
  --path src/apps/city/__tests__/routesApp.test.ts \
  --path src/apps/city/__tests__/surface.test.ts

# Pass 3: rename to the package layout, most specific first.
git filter-repo --force \
  --path-rename src/lib/scene3d/__tests__/:tests/engine/scene3d/ \
  --path-rename src/lib/scene3d/:src/engine/scene3d/ \
  --path-rename src/apps/city/__tests__/:tests/engine/ \
  --path-rename src/apps/city/core/:src/engine/core/ \
  --path-rename src/apps/city/schemas.ts:src/source/schemas.ts \
  --path-rename src/apps/city/city.css:src/engine/city.css \
  --path-rename scripts/asset-kit/:kit/ \
  --path-rename specs/arbora-city/:specs/world/

# No generated artifact may enter the history.
if [ -n "$(git log --all --oneline -- '*.glb')" ]; then
  echo "extract: the filtered history still holds a GLB; stopping before the merge" >&2
  exit 1
fi

cd "$target"
git remote add overstory-extract "$scratch/overstory"
git fetch --quiet overstory-extract
git merge --allow-unrelated-histories --no-ff overstory-extract/main \
  -m "Import the city engine, scene library, kit scripts and world spec from overstory"
git remote remove overstory-extract
