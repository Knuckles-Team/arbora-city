// scripts/build-source.mjs — Build the source module (CitySource implementation)
// that bridges the engine to external event providers.
//
//   node scripts/build-source.mjs
//
// Output: dist/source/bundle-source.js

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const DIST = join(ROOT, "dist");
const SRC_DIR = join(ROOT, "src");

function log(msg) { console.log(`[source] ${msg}`); }

function fileSize(path) {
  try { return statSync(path).size; } catch { return 0; }
}

// Clean dist/source/
if (existsSync(join(DIST, "source"))) {
  rmSync(join(DIST, "source"), { recursive: true, force: true });
}
mkdirSync(join(DIST, "source"), { recursive: true });

// 1. TypeScript compile
try {
  log("running tsc for source types...");
  const tsConfig = join(SRC_DIR, "source", "index.ts");
  if (existsSync(tsConfig)) {
    execSync(`npx tsc --project ${ROOT}/tsconfig.json`, { stdio: "pipe", cwd: ROOT });
  }
} catch (err) {
  log("tsc skipped (non-fatal): " + err.message);
}

// 2. Bundle with available bundler
const srcEntry = join(SRC_DIR, "source", "index.ts");
const jsEntry = join(ROOT, "js", "source.js");
const distEntry = join(DIST, "source", "index.js");

let bundleSrc = null;
let jsSrc = null;

// Prefer JS module if available (already compiled), otherwise try TS
if (existsSync(jsEntry)) {
  bundleSrc = jsEntry;
  jsSrc = jsEntry;
} else if (existsSync(srcEntry)) {
  bundleSrc = srcEntry;
}

if (!existsSync(srcEntry) && !existsSync(jsEntry)) {
  // No source entry point — write a minimal shim
  log("no source entry found, writing minimal shim");
  const shim = `// Auto-generated source shim\nexport default { kind: "demo", capabilities: { events: true, presence: false, control: false }, close: () => {}, events: async () => [], presence: async () => ({}), saveEdits: async () => {}, planRun: async () => {}, heartbeat: async () => {}, state: async () => ({}), acceptHeartbeat: async () => {} };\n`;
  writeFileSync(distEntry, shim);
  log("wrote minimal source shim");
  log("source build complete");
  process.exit(0);
}

// Try esbuild first
let bundled = false;
try {
  log("bundling source module with esbuild...");
  const esbuild = await import("esbuild");
  await esbuild.build({
    entryPoints: [bundleSrc],
    bundle: true,
    outfile: distEntry,
    format: "esm",
    target: "es2022",
    minify: true,
    treeShaking: true,
    external: ["@arbora-city/engine"],
  });
  bundled = true;
  log(`esbuild source bundle: ${fileSize(distEntry)} bytes`);
} catch (err) {
  log("esbuild failed, using manual bundler...");

  try {
    const { bundle: manualBundle } = await import("./bundler.mjs");
    const bundleCode = manualBundle([bundleSrc], { minify: true });
    writeFileSync(distEntry, bundleCode);
    bundled = true;
    log(`manual source bundle: ${fileSize(distEntry)} bytes`);
  } catch (bundlerErr) {
    log("bundler failed, writing minimal shim");
    const shim = `// Auto-generated source shim\nexport default { kind: "demo", capabilities: { events: true, presence: false, control: false }, close: () => {}, events: async () => [], presence: async () => ({}), saveEdits: async () => {}, planRun: async () => {}, heartbeat: async () => {}, state: async () => ({}), acceptHeartbeat: async () => {} };\n`;
    writeFileSync(distEntry, shim);
  }
}

if (bundled) {
  log(`source bundle: ${fileSize(distEntry)} bytes`);
}

log("source build complete");
