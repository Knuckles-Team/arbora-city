// scripts/kit-validate.mjs — kit validation: asset lock, HTML structure, and
// spec standard compliance for the arbora-city static web app.
//
//   node scripts/kit-validate.mjs

import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

let failures = 0;

function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  — ${extra}` : ""}`);
  if (!cond) failures++;
}

function fileExists(relPath) {
  try { readFileSync(join(ROOT, relPath)); return true; } catch { return false; }
}

try {
  // ---- 1. package.json ----
  {
    const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
    check("package.json: name present", !!pkg.name);
    check("package.json: version present", !!pkg.version);
    check("package.json: type module", pkg.type === "module");
  }

  // ---- 2. assets.lock.json integrity ----
  {
    const lock = JSON.parse(readFileSync(join(ROOT, "assets.lock.json"), "utf8"));
    check("assets.lock.json: files key present", !!lock.files);
    let verified = 0;
    const entries = Object.entries(lock.files);
    for (const [relPath, spec] of entries) {
      const absPath = join(ROOT, relPath);
      let exists = true;
      let sizeOk = false;
      let hashOk = false;
      try {
        const buf = readFileSync(absPath);
        sizeOk = buf.byteLength === spec.bytes;
        const hash = createHash("sha256").update(buf).digest("hex");
        hashOk = hash === spec.sha256;
        verified++;
      } catch {
        exists = false;
      }
      check(`lockfile: ${relPath} exists`, exists, `${relPath}: ${exists ? "OK" : "MISSING"}`);
      check(`lockfile: ${relPath} size`, sizeOk, `${relPath}: size ${sizeOk ? "OK" : "MISMATCH"}`);
      check(`lockfile: ${relPath} sha256`, hashOk, `${relPath}: hash ${hashOk ? "OK" : "MISMATCH"}`);
    }
    check("lockfile: all entries verified", verified === entries.length, `${verified}/${entries.length}`);
  }

  // ---- 3. index.html structure ----
  {
    const html = readFileSync(join(ROOT, "index.html"), "utf8");
    check("index.html: DOCTYPE present", html.trimStart().startsWith("<!doctype"));
    check("index.html: importmap present", html.includes("importmap"));
    check("index.html: CSS link present", html.includes('href="css/style.css"'));
    check("index.html: mode badge element", html.includes("mode-badge"));
    check("index.html: clock element", html.includes("clock"));
    check("index.html: topbar element", html.includes("topbar"));
    check("index.html: population list element", html.includes("pop-list"));
    check("index.html: feed element", html.includes("feed"));
    check("index.html: ES module scripts (js/)", /<script.*type="module".*src="js\//.test(html));
  }

  // ---- 4. CSS directory ----
  {
    const cssFiles = readdirSync(join(ROOT, "css"));
    check("css/: style.css exists", cssFiles.includes("style.css"));
  }

  // ---- 5. js/ modules ----
  {
    const jsFiles = readdirSync(join(ROOT, "js"));
    check("js/: main.js exists", jsFiles.includes("main.js"));
    check("js/: sim.js exists", jsFiles.includes("sim.js"));
    check("js/: events.js exists", jsFiles.includes("events.js"));
    check("js/: render3d.js exists", jsFiles.includes("render3d.js"));
    check("js/: render2d.js exists", jsFiles.includes("render2d.js"));
    check("js/: ui.js exists", jsFiles.includes("ui.js"));
    check("js/: ecosystem.js exists", jsFiles.includes("ecosystem.js"));
    check("js/: layout.js exists", jsFiles.includes("layout.js"));
    check("js/: assets.js exists", jsFiles.includes("assets.js"));
  }

  // ---- 6. specs/ directory structure ----
  {
    const specDirs = readdirSync(join(ROOT, "specs"));
    check("specs/: arbora-city spec exists", specDirs.includes("arbora-city"));
    check("specs/: arbora-city/spec.md exists", fileExists("specs/arbora-city/spec.md"));
    check("specs/: arbora-city/plan.md exists", fileExists("specs/arbora-city/plan.md"));
    check("specs/: arbora-city/tasks.md exists", fileExists("specs/arbora-city/tasks.md"));
  }

  // ---- 7. .specify/ constitution ----
  {
    check(".specify/memory/: constitution.md exists", fileExists(".specify/memory/constitution.md"));
  }

  // ---- 8. test/ directory ----
  {
    check("test/: verify.mjs exists", fileExists("test/verify.mjs"));
  }

  // ---- 9. assets/riders/ count ----
  {
    const riderFiles = readdirSync(join(ROOT, "assets", "riders"));
    check("assets/riders/: expected GLB count", riderFiles.length >= 17, `${riderFiles.length} files`);
  }

  // ---- 10. No stray files at root (canonical layout) ----
  {
    const rootFiles = readdirSync(ROOT);
    const allowed = [
      ".specify", ".github", ".gitignore",
      "assets", "css", "js", "screenshots", "specs", "src", "test",
      "assets.lock.json", "index.html", "package.json", "README.md",
      "SOURCES.md", "scripts"
    ];
    const extras = rootFiles.filter(f => !allowed.includes(f) && !f.startsWith("."));
    check("root: no stray files", extras.length === 0, extras.length ? extras.join(", ") : "clean");
  }
} catch (err) {
  failures++;
  console.log(`FAIL  uncaught exception during kit validation: ${err && err.stack ? err.stack.split("\n").slice(0, 4).join(" | ") : err}`);
}

console.log(failures === 0 ? "\nALL KIT CHECKS PASSED" : `\n${failures} KIT CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
