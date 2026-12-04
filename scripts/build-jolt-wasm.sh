#!/usr/bin/env bash
# Build the pinned Jolt WebAssembly module with WebAssembly SIMD (CITY-ARCH-R020.1, CITY-PACKAGE-R013).
#
#   scripts/build-jolt-wasm.sh [work-dir]
#
# The published jolt-physics package ships no SIMD build, so the module is built from the pinned
# JoltPhysics.js source with Emscripten. The output replaces vendor/jolt-physics/dist and
# vendor/jolt-physics/build.lock.json, which records the source, the toolchain, the command and the digests.
# Needs git, cmake 3.13+, python3 and node on PATH, plus network access to fetch the pinned sources.
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
WORK="${1:-$(mktemp -d)}"
JS_URL=https://github.com/jrouwe/JoltPhysics.js.git
JS_TAG=1.1.2
JS_COMMIT=4a180925b90660a19b75ae576bd8abca6673bf71
EMSDK_URL=https://github.com/emscripten-core/emsdk.git
EMSDK_VERSION=6.0.13
# One line, so the lock records the exact configuration. The memory is a 64 MiB start that may grow.
CMAKE_FLAGS="-DCMAKE_BUILD_TYPE=Distribution -DENABLE_SIMD=ON -DALLOW_MEMORY_GROWTH=ON -DINITIAL_MEMORY=67108864"
EMCC_CFLAGS_VALUE="-flto"

mkdir -p "$WORK"
cd "$WORK"
[ -d emsdk ] || git clone --depth 1 "$EMSDK_URL" emsdk
(cd emsdk && ./emsdk install "$EMSDK_VERSION" && ./emsdk activate "$EMSDK_VERSION")
# shellcheck disable=SC1091
source emsdk/emsdk_env.sh >/dev/null
[ -d jolt-js ] || git clone --depth 1 --branch "$JS_TAG" --recurse-submodules --shallow-submodules "$JS_URL" jolt-js
cd jolt-js
[ "$(git rev-parse HEAD)" = "$JS_COMMIT" ] || { echo "build-jolt-wasm: tag $JS_TAG is not $JS_COMMIT" >&2; exit 1; }
rm -rf dist Build/simd
mkdir dist
export EMCC_CFLAGS="$EMCC_CFLAGS_VALUE"
# shellcheck disable=SC2086
cmake -B Build/simd $CMAKE_FLAGS
cmake --build Build/simd --target jolt-wasm -j"${BUILD_JOBS:-4}"

OUT="$REPO/vendor/jolt-physics/dist"
mkdir -p "$OUT"
cp dist/jolt-physics.wasm.js dist/jolt-physics.wasm.wasm "$OUT/"
JOLT_COMMIT="$(grep -o 'GIT_TAG *"[0-9a-f]*"' CMakeLists.txt | grep -o '[0-9a-f]\{40\}')"
EMSDK_VERSION="$EMSDK_VERSION" JS_URL="$JS_URL" JS_TAG="$JS_TAG" JS_COMMIT="$JS_COMMIT" JOLT_COMMIT="$JOLT_COMMIT" \
  CMAKE_FLAGS="$CMAKE_FLAGS" EMCC_CFLAGS_VALUE="$EMCC_CFLAGS_VALUE" OUT="$OUT" node -e '
const { createHash } = require("node:crypto")
const { readFileSync, writeFileSync } = require("node:fs")
const sha = (f) => createHash("sha256").update(readFileSync(`${process.env.OUT}/${f}`)).digest("hex")
const e = process.env
const lock = {
  module: "jolt-physics",
  version: e.JS_TAG,
  licence: "MIT",
  source: { url: e.JS_URL, tag: e.JS_TAG, commit: e.JS_COMMIT, joltPhysicsCommit: e.JOLT_COMMIT },
  toolchain: { emsdk: e.EMSDK_VERSION },
  features: ["wasm-simd128"],
  command: `EMCC_CFLAGS="${e.EMCC_CFLAGS_VALUE}" cmake -B Build/simd ${e.CMAKE_FLAGS} && cmake --build Build/simd --target jolt-wasm`,
  recipe: "scripts/build-jolt-wasm.sh",
  files: { "jolt-physics.wasm.wasm": sha("jolt-physics.wasm.wasm"), "jolt-physics.wasm.js": sha("jolt-physics.wasm.js") },
}
writeFileSync(`${e.OUT}/../build.lock.json`, `${JSON.stringify(lock, null, 2)}\n`)
'
echo "build-jolt-wasm: wrote $OUT and build.lock.json"
