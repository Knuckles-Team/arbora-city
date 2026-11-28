// scripts/build.mjs — Main build script for arbora-city.
//
//   node scripts/build.mjs
//
// Steps:
//   1. Creates dist/ directory structure
//   2. Copies JS modules to dist/js/
//   3. Compiles TypeScript (src/engine/) via tsc (optional, non-fatal)
//   4. Bundles engine modules (sim, events, layout, ecosystem, assets, etc.)
//      using the manual bundler (with esbuild fallback if available)
//   5. Copies CSS from css/
//   6. Copies assets from assets/
//   7. Copies embed HTML (index.html)
//   8. Generates coverage manifest
//   9. Runs kit build (style.json, families.json)

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, copyFileSync, rmSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const DIST = join(ROOT, "dist");
const JS_DIR = join(ROOT, "js");
const SRC_DIR = join(ROOT, "src");

// ---- Helpers ----------------------------------------------------------------

function log(msg) {
  console.log(`  [build] ${msg}`);
}

function clean() {
  if (existsSync(DIST)) {
    rmSync(DIST, { recursive: true, force: true });
  }
  mkdirSync(DIST, { recursive: true });
  log("cleaned dist/");
}

function mkdirs(...paths) {
  for (const p of paths) {
    mkdirSync(join(DIST, p), { recursive: true });
  }
}

function copyDir(src, dest) {
  const srcBase = join(ROOT, src);
  const destBase = join(DIST, dest);
  const entries = readdirSync(srcBase, { withFileTypes: true });
  mkdirSync(destBase, { recursive: true });
  for (const entry of entries) {
    const srcPath = join(srcBase, entry.name);
    const destPath = join(destBase, entry.name);
    if (entry.isDirectory()) {
      copyDir(src + "/" + entry.name, dest + "/" + entry.name);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}

function fileSize(path) {
  try {
    return statSync(path).size;
  } catch {
    return 0;
  }
}

// ---- 1. Clean and prepare ---------------------------------------------------
clean();
mkdirs("js", "css", "css/engine", "assets", "assets/riders", "engine", "kit", "embed", "coverage");

// ---- 2. Copy JS modules (shipped as-is) --------------------------------------
log("copying js/ modules...");
copyDir("js", "js");
log(`  copied ${readdirSync(JS_DIR).length} JS modules`);

// ---- 3. Copy CSS ------------------------------------------------------------
log("copying css/...");
copyDir("css", "css");
const cssCount = readdirSync(join(ROOT, "css")).length;
log(`  copied ${cssCount} CSS files (including engine.css)`);

// ---- 4. Copy assets ----------------------------------------------------------
log("copying assets/...");
copyDir("assets", "assets");
const riderCount = existsSync(join(ROOT, "assets", "riders"))
  ? readdirSync(join(ROOT, "assets", "riders")).length
  : 0;
log(`  copied ${riderCount} rider models`);

// ---- 5. Copy embed HTML ------------------------------------------------------
log("copying index.html...");
copyFileSync(join(ROOT, "index.html"), join(DIST, "index.html"));

// Copy the embed page
if (existsSync(join(SRC_DIR, "embed", "index.html"))) {
  copyFileSync(join(SRC_DIR, "embed", "index.html"), join(DIST, "embed", "index.html"));
  log("copied embed/index.html");
}

// ---- 6. Copy assets lockfile -------------------------------------------------
if (existsSync(join(ROOT, "assets.lock.json"))) {
  copyFileSync(join(ROOT, "assets.lock.json"), join(DIST, "assets.lock.json"));
  log("copied assets.lock.json");
}

// ---- 7. TypeScript compilation (engine types only) --------------------------
log("running tsc (if available)...");
try {
  const tsConfig = join(ROOT, "tsconfig.json");
  if (existsSync(tsConfig)) {
    execSync(`npx tsc --project ${tsConfig}`, { stdio: "pipe", cwd: ROOT });
    const engineDist = join(DIST, "engine");
    if (existsSync(engineDist)) {
      const files = readdirSync(engineDist);
      log(`tsc compiled ${files.length} files to dist/engine/`);
    }
  }
} catch (err) {
  // Non-fatal: tsc may not be installed
  const stderr = err.stderr?.toString() || err.message || "";
  if (stderr.includes("tsc") || stderr.includes("typescript") || err.code === 1) {
    log("tsc skipped (TypeScript not installed — non-fatal)");
  } else {
    console.warn("[build] tsc warning:", stderr.trim().split("\n").slice(-3).join("\n     "));
  }
}

// ---- 8. Bundle engine -------------------------------------------------------
// Collect all JS source files for the engine bundle
const engineModules = [
  "ecosystem.js",   // core data (buildings, connectors, characters)
  "layout.js",      // city layout (plots, roads, buildings placement)
  "events.js",      // event bus
  "assets.js",      // asset management
  "sim.js",         // simulation engine (main game loop)
  "render2d.js",    // 2D renderer (canvas fallback)
  "render3d.js",    // 3D renderer (Three.js)
  "ui.js",          // UI layer
  "main.js",        // bootstrap / main entry
].map(f => join(JS_DIR, f));

// Filter to only files that exist
const existingModules = engineModules.filter(f => existsSync(f));

if (existingModules.length > 0) {
  log(`bundling ${existingModules.length} engine modules...`);

  // Try esbuild first, fall back to manual bundler
  let bundled = false;
  let bundlePath = join(DIST, "engine", "bundle.js");

  // Try esbuild
  try {
    log("trying esbuild...");
    const esbuild = await import("esbuild");
    await esbuild.build({
      entryPoints: existingModules,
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
    // esbuild not available — use manual bundler
    log("esbuild not available, using manual bundler...");
    try {
      const { bundle: manualBundle } = await import("./bundler.mjs");
      const bundleCode = manualBundle(existingModules, {
        minify: true,
      });
      writeFileSync(bundlePath, bundleCode);
      bundled = true;
      log(`manual bundle: ${fileSize(bundlePath)} bytes`);
    } catch (bundlerErr) {
      console.error("[build] bundler error:", bundlerErr.message);
      // Write individual files as fallback
      log("fallback: copying individual modules to dist/engine/");
      for (const mod of existingModules) {
        const name = mod.replace(/.*\/js\//, "");
        copyFileSync(mod, join(DIST, "engine", name));
      }
    }
  }

  // Generate engine stats
  if (bundled) {
    const size = fileSize(bundlePath);
    let gzippedSize = 0;
    try {
      const { gzipSync } = await import("node:zlib");
      const compressed = gzipSync(readFileSync(bundlePath));
      gzippedSize = compressed.length;
    } catch {
      // zlib unavailable — ignore
    }
    log(`engine bundle: ${size} bytes (${gzippedSize} bytes gzipped)`);
  }
} else {
  log("no engine modules found to bundle");
}

// ---- 9. Generate coverage manifest -------------------------------------------
log("generating coverage manifest...");
const moduleFiles = readdirSync(join(DIST, "js")).filter(f => f.endsWith(".js"));
const manifest = {
  version: "1.0",
  buildTime: new Date().toISOString(),
  modules: moduleFiles.map(f => ({
    name: f.replace(".js", ""),
    path: "js/" + f,
    size: fileSize(join(DIST, "js", f)),
  })),
  totalModules: moduleFiles.length,
};

// Add engine bundle info
if (existsSync(join(DIST, "engine", "bundle.js"))) {
  manifest.engineBundle = {
    path: "engine/bundle.js",
    size: fileSize(join(DIST, "engine", "bundle.js")),
  };
}

// Also add individual engine files if bundled that way
if (existsSync(join(DIST, "engine"))) {
  const engineFiles = readdirSync(join(DIST, "engine"));
  manifest.engineFiles = engineFiles.filter(f => f.endsWith(".js")).map(f => ({
    name: f.replace(".js", ""),
    path: "engine/" + f,
    size: fileSize(join(DIST, "engine", f)),
  }));
}

writeFileSync(join(DIST, "coverage-manifest.json"), JSON.stringify(manifest, null, 2));
log(`coverage manifest: ${moduleFiles.length} modules`);

// ---- 10. Run kit build -------------------------------------------------------
log("running kit build...");
try {
  // Copy kit definitions
  if (existsSync(join(SRC_DIR, "kit"))) {
    copyDir("kit", "kit");
    log("copied kit/ (style.json, families.json)");
  }
  // Copy coverage manifest
  if (existsSync(join(SRC_DIR, "coverage", "manifest.json"))) {
    copyFileSync(join(SRC_DIR, "coverage", "manifest.json"), join(DIST, "coverage", "manifest.json"));
    log("copied coverage/manifest.json");
  }
  await import("./build-kit.mjs");
  log("kit build complete");
} catch (err) {
  console.warn("[build] kit build failed (non-fatal):", err.message);
}

log("build complete");
