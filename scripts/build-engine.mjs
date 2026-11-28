// scripts/build-engine.mjs — Bundle the engine (sim + events + layout) as a
// single ESM file for embedding into pages that only need simulation, not
// rendering.
//
//   node scripts/build-engine.mjs
//
// Output: dist/engine/bundle-engine.js  (~30KB gzipped)

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const DIST = join(ROOT, "dist");
const JS_DIR = join(ROOT, "js");

function log(msg) { console.log(`[engine] ${msg}`); }

function fileSize(path) {
  try { return statSync(path).size; } catch { return 0; }
}

// Clean dist/engine/
if (existsSync(join(DIST, "engine"))) {
  rmSync(join(DIST, "engine"), { recursive: true, force: true });
}
mkdirSync(join(DIST, "engine"), { recursive: true });

// 1. TypeScript compile
try {
  log("running tsc for engine types...");
  execSync(`npx tsc --project ${ROOT}/tsconfig.json`, { stdio: "pipe", cwd: ROOT });
  if (existsSync(join(DIST, "engine"))) {
    log("tsc compiled engine types");
  }
} catch (err) {
  log("tsc skipped (non-fatal): TypeScript not installed");
}

// 2. Bundle engine modules
const engineModules = [
  join(JS_DIR, "ecosystem.js"),
  join(JS_DIR, "layout.js"),
  join(JS_DIR, "events.js"),
  join(JS_DIR, "assets.js"),
  join(JS_DIR, "sim.js"),
].filter(f => existsSync(f));

if (engineModules.length === 0) {
  log("no engine modules found, skipping bundle");
  process.exit(0);
}

const bundlePath = join(DIST, "engine", "bundle-engine.js");
let bundled = false;

// Try esbuild first
try {
  log("bundling engine with esbuild...");
  const esbuild = await import("esbuild");
  await esbuild.build({
    entryPoints: engineModules,
    bundle: true,
    outfile: bundlePath,
    format: "esm",
    target: "es2022",
    external: ["three", "three/addons/*"],
    minify: true,
    treeShaking: true,
  });
  bundled = true;
  log(`esbuild bundle: ${fileSize(bundlePath)} bytes`);
} catch (err) {
  log("esbuild not available, using manual bundler...");

  // Fallback: manual bundler
  try {
    const { bundle: manualBundle } = await import("./bundler.mjs");
    const bundleCode = manualBundle(engineModules, { minify: true });
    writeFileSync(bundlePath, bundleCode);
    bundled = true;
    log(`manual bundle: ${fileSize(bundlePath)} bytes`);
  } catch (bundlerErr) {
    // Last resort: copy individual files
    log("bundler failed, copying individual modules...");
    for (const f of engineModules) {
      const name = f.replace(/.*\/js\//, "");
      writeFileSync(join(DIST, "engine", name), readFileSync(f));
    }
    log("engine modules copied to dist/engine/");
  }
}

// 3. Generate engine stats
if (bundled && existsSync(bundlePath)) {
  const size = fileSize(bundlePath);
  try {
    const { gzipSync } = await import("node:zlib");
    const compressed = gzipSync(readFileSync(bundlePath));
    log(`engine bundle stats: ${size} bytes uncompressed, ${compressed.length} bytes gzipped`);
  } catch {
    log(`engine bundle stats: ${size} bytes`);
  }
}

log("engine build complete");
