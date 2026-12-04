#!/usr/bin/env bash
# Regenerates every committed reference vector and the metadata table of FastNoise2 1.1.1.
#
#   planet-engine/tools/fn2-reference/generate/generate.sh [work-dir]
#
# Needs git, cmake and clang (C++17). It clones the pinned tag, builds the library with
# strict floating point (`FASTNOISE2_STRICT_FP=ON`), and asks for the scalar feature set when it
# loads each graph, so the vectors do not depend on the host CPU.
set -euo pipefail

root="$(cd "$(dirname "$0")/../../.." && pwd)"
work="${1:-${TMPDIR:-/tmp}/fastnoise2-1.1.1-reference}"
tag=v1.1.1
mkdir -p "$work"

if [ ! -d "$work/src/.git" ]; then
  git clone --quiet --branch "$tag" --depth 1 https://github.com/Auburn/FastNoise2 "$work/src"
fi
test "$(git -C "$work/src" describe --tags)" = "$tag"

# The library dispatches on the CPU and, on x86, compiles SSE2 and wider sets only. Limit the build to
# the scalar set so that loading a graph with the scalar feature set works on every host.
sed -i 's/fastsimd_create_dispatch_library(FastSIMD_FastNoise ${FASTSIMD_RELAXED} SOURCES/fastsimd_create_dispatch_library(FastSIMD_FastNoise ${FASTSIMD_RELAXED} FEATURE_SETS SCALAR SOURCES/' "$work/src/src/CMakeLists.txt"
grep -q 'FEATURE_SETS SCALAR' "$work/src/src/CMakeLists.txt"

# Use clang: the scalar cellular nodes hang when the library is built with GCC 15.2.
export CC="${CC:-clang}" CXX="${CXX:-clang++}"
cmake -S "$work/src" -B "$work/build" -DCMAKE_BUILD_TYPE=Release -DFASTNOISE2_TOOLS=OFF \
  -DFASTNOISE2_TESTS=OFF -DFASTNOISE2_STRICT_FP=ON >/dev/null
cmake --build "$work/build" -j "${JOBS:-4}" >/dev/null

"$CXX" -std=c++17 -O1 -DFASTNOISE_STATIC_LIB -I"$work/src/include" -I"$work/build/_deps/fastsimd-src/include" \
  "$root/tools/fn2-reference/generate/generate.cpp" "$work/build/Release/lib/libFastNoise.a" -lpthread \
  -o "$work/generate"

# The metadata table of the library: the index a node has in the encoded tree.
"$CXX" -std=c++17 -O1 -DFASTNOISE_STATIC_LIB -I"$work/src/include" -I"$work/build/_deps/fastsimd-src/include" \
  "$root/tools/fn2-reference/generate/metadata.cpp" "$work/build/Release/lib/libFastNoise.a" -lpthread \
  -o "$work/metadata"
"$work/metadata" >"$root/tools/fn2-reference/fixtures/metadata-1.1.1.txt"

# Registry graphs: a 64 x 64 x 4 grid at the seeds 0, 42 and 1337.
registry=$(node -e 'for (const g of JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).graphs) console.log(g.file)' "$root/graphs/graphs.json")
cd "$root/graphs"
# shellcheck disable=SC2086
"$work/generate" reference 64 64 4 0,42,1337 $registry

# Coverage graphs: one per supported node and option, a 16 x 16 x 4 grid at the seeds 0 and 42.
cd "$root/tools/fn2-reference/fixtures/coverage"
"$work/generate" . 16 16 4 0,42 ./*.fn2

# Mismatch fixture: the evaluator reads `mismatch/cov-simplex.fn2`, and the reference vectors come
# from the same graph with one changed Simplex constant (its feature scale), so the two disagree.
cd "$root/tools/fn2-reference/fixtures/mismatch"
"$work/generate" . 16 16 4 0,42 reference-source/cov-simplex.fn2
