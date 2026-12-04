#!/usr/bin/env bash
# Build the pinned Jolt WebAssembly module (CITY-ARCH-R020.1, CITY-PACKAGE-R013).
#
#   scripts/build-jolt-wasm.sh [work-dir]
#
# The modules are the pinned JoltPhysics.js source with the patch series of packages/jolt-wasm/patches applied,
# built with Emscripten and WebAssembly SIMD. The output goes to packages/jolt-wasm/dist (never committed; the
# release job publishes the package) and packages/jolt-wasm/build.lock.json (committed) records the source, the
# toolchain, the command, the SHA-256 of every patch and the SHA-256 of every built file.
# PACKAGE_DIR overrides the output package directory, so a second build can be compared with the first.
# Needs git, cmake 3.13+, python3 and node on PATH, plus network access to fetch the pinned sources.
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
PACKAGE="${PACKAGE_DIR:-$REPO/packages/jolt-wasm}"
WORK="${1:-$(mktemp -d)}"
JS_URL=https://github.com/jrouwe/JoltPhysics.js.git
JS_TAG=1.1.2
JS_COMMIT=4a180925b90660a19b75ae576bd8abca6673bf71
EMSDK_URL=https://github.com/emscripten-core/emsdk.git
EMSDK_VERSION=6.0.13
# One line, so the lock records the exact configuration. The memory is a 64 MiB start that may grow.
CMAKE_FLAGS="-DCMAKE_BUILD_TYPE=Distribution -DENABLE_SIMD=ON -DALLOW_MEMORY_GROWTH=ON -DINITIAL_MEMORY=67108864"
EMCC_CFLAGS_VALUE="-flto"
PATCHES="$REPO/packages/jolt-wasm/patches"

mkdir -p "$WORK"
cd "$WORK"
[ -d emsdk ] || git clone --depth 1 "$EMSDK_URL" emsdk
(cd emsdk && ./emsdk install "$EMSDK_VERSION" && ./emsdk activate "$EMSDK_VERSION")
# shellcheck disable=SC1091
source emsdk/emsdk_env.sh >/dev/null
rm -rf jolt-js
git clone --depth 1 --branch "$JS_TAG" --recurse-submodules --shallow-submodules "$JS_URL" jolt-js
cd jolt-js
[ "$(git rev-parse HEAD)" = "$JS_COMMIT" ] || { echo "build-jolt-wasm: tag $JS_TAG is not $JS_COMMIT" >&2; exit 1; }
JOLT_COMMIT="$(grep -o 'GIT_TAG *"[0-9a-f]*"' CMakeLists.txt | grep -o '[0-9a-f]\{40\}')"
# The patch series applies in file-name order; each patch must apply cleanly to the pinned source.
shopt -s nullglob
for patch in "$PATCHES"/*.patch; do
  git apply --whitespace=nowarn "$patch" || { echo "build-jolt-wasm: $patch does not apply" >&2; exit 1; }
done
shopt -u nullglob
mkdir dist
export EMCC_CFLAGS="$EMCC_CFLAGS_VALUE"
# shellcheck disable=SC2086
cmake -B Build/simd $CMAKE_FLAGS
cmake --build Build/simd --target jolt-wasm -j"${BUILD_JOBS:-4}"
# The multithreaded variant (pthreads, SharedArrayBuffer): built beside the single-thread module, never loaded by
# the loader, and used only by the threaded proofs. It needs a cross-origin isolated page.
# shellcheck disable=SC2086
cmake -B Build/mt $CMAKE_FLAGS -DENABLE_MULTI_THREADING=ON
cmake --build Build/mt --target jolt-wasm -j"${BUILD_JOBS:-4}"

OUT="$PACKAGE/dist"
rm -rf "$OUT"
mkdir -p "$OUT"
cp dist/jolt-physics.wasm.js dist/jolt-physics.wasm.wasm dist/jolt-physics.multithread.wasm.js dist/jolt-physics.multithread.wasm.wasm dist/types.d.ts "$OUT/"
for name in jolt-physics.wasm jolt-physics.multithread.wasm; do
  printf 'import Jolt from "./types";\n\nexport default Jolt;\nexport * from "./types";\n' >"$OUT/$name.d.ts"
done
EMSDK_VERSION="$EMSDK_VERSION" JS_URL="$JS_URL" JS_TAG="$JS_TAG" JS_COMMIT="$JS_COMMIT" JOLT_COMMIT="$JOLT_COMMIT" \
  CMAKE_FLAGS="$CMAKE_FLAGS" EMCC_CFLAGS_VALUE="$EMCC_CFLAGS_VALUE" OUT="$OUT" PATCHES="$PATCHES" PACKAGE="$PACKAGE" node -e '
const { createHash } = require("node:crypto")
const { readFileSync, readdirSync, writeFileSync, existsSync } = require("node:fs")
const sha = (f) => createHash("sha256").update(readFileSync(f)).digest("hex")
const e = process.env
const patches = existsSync(e.PATCHES) ? readdirSync(e.PATCHES).filter((f) => f.endsWith(".patch")).sort() : []
const pkg = JSON.parse(readFileSync(`${e.PACKAGE}/package.json`, "utf8"))
const lock = {
  module: "jolt-physics",
  package: pkg.name,
  version: pkg.version,
  licence: "MIT",
  source: { url: e.JS_URL, tag: e.JS_TAG, commit: e.JS_COMMIT, joltPhysicsCommit: e.JOLT_COMMIT },
  patches: patches.map((file) => ({ file, sha256: sha(`${e.PATCHES}/${file}`) })),
  toolchain: { emsdk: e.EMSDK_VERSION },
  features: ["wasm-simd128"],
  command: `EMCC_CFLAGS="${e.EMCC_CFLAGS_VALUE}" cmake -B Build/simd ${e.CMAKE_FLAGS} && cmake --build Build/simd --target jolt-wasm`,
  threadedCommand: `EMCC_CFLAGS="${e.EMCC_CFLAGS_VALUE}" cmake -B Build/mt ${e.CMAKE_FLAGS} -DENABLE_MULTI_THREADING=ON && cmake --build Build/mt --target jolt-wasm`,
  recipe: "scripts/build-jolt-wasm.sh",
  files: Object.fromEntries(["jolt-physics.wasm.wasm", "jolt-physics.wasm.js", "jolt-physics.multithread.wasm.wasm", "jolt-physics.multithread.wasm.js"].map((f) => [f, sha(`${e.OUT}/${f}`)])),
}
const text = `${JSON.stringify(lock, null, 2)}\n`
writeFileSync(`${e.PACKAGE}/build.lock.json`, text)
'
echo "build-jolt-wasm: wrote $OUT and $PACKAGE/build.lock.json"
