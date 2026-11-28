// scripts/build-kit.mjs — Generate kit assets (style.json, families.json)
//
//   node scripts/build-kit.mjs
//
// Produces:
//   dist/kit/style.json     - Color/typography/token manifest
//   dist/kit/families.json  - Character/connector family metadata

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const KIT = join(DIST, "kit");

function log(msg) { console.log(`[kit] ${msg}`); }

// Read the CSS for token extraction
function extractTokens() {
  const cssPath = join(ROOT, "css", "style.css");
  if (!existsSync(cssPath)) return { colors: [], fonts: [] };
  
  const css = readFileSync(cssPath, "utf8");
  const colorMatches = css.match(/#[0-9a-fA-F]{3,8}/g) || [];
  const uniqueColors = [...new Set(colorMatches.map(c => c.toLowerCase()))];
  
  // Extract font families from CSS
  const fontMatches = css.match(/font-family:\s*([^;]+)/g) || [];
  const fonts = [...new Set(fontMatches.map(m => m.replace(/font-family:\s*/, "").trim()))];
  
  return { colors: uniqueColors, fonts };
}

// Build style manifest from CSS + known values
function buildStyleManifest() {
  log("building style manifest...");
  const { colors, fonts } = extractTokens();
  
  const manifest = {
    version: "1.0",
    name: "arbora-city",
    generated: new Date().toISOString(),
    colors: {
      primary: "#5ea0ff",
      accent: "#37d0c3",
      warning: "#ffd166",
      danger: "#ff5e5e",
      success: "#3ddc84",
      neutral: "#8a94a8",
      dark: "#10141c",
      light: "#e8ecf4",
      known: colors,
    },
    typography: {
      fontStack: fonts.length > 0 ? fonts : ["system-ui", "sans-serif"],
      sizes: {
        xs: "0.75rem",
        sm: "0.875rem",
        base: "1rem",
        lg: "1.125rem",
        xl: "1.25rem",
        xl2: "1.5rem",
      },
    },
    spacing: {
      xs: "0.25rem",
      sm: "0.5rem",
      md: "1rem",
      lg: "1.5rem",
      xl: "2rem",
      xl2: "3rem",
    },
  };
  return manifest;
}

// Build families manifest from ecosystem data
async function buildFamiliesManifest() {
  log("building families manifest...");
  const mod = await import("file:///" + join(ROOT, "js", "ecosystem.js"));
  const { ROSTER, CONNECTOR_CATALOG, CORE_COMPONENTS } = mod;
  
  const characters = ROSTER.map(r => ({
    id: r.rider,
    name: r.name,
    kind: r.kind,
    hue: r.hue,
  }));
  
  const connectors = CONNECTOR_CATALOG.map(c => ({
    id: c.id,
    name: c.name,
    repo: c.repo,
    archetype: c.archetype,
    color: "#" + c.color.toString(16).padStart(6, "0"),
    live: c.live || false,
  }));
  
  const coreBuildings = CORE_COMPONENTS.map(c => ({
    id: c.id,
    name: c.name,
    kind: c.kind,
    color: "#" + c.color.toString(16).padStart(6, "0"),
  }));
  
  return {
    version: "1.0",
    generated: new Date().toISOString(),
    characters,
    connectors,
    coreBuildings,
    stats: {
      totalCharacters: characters.length,
      totalConnectors: connectors.length,
      totalCoreBuildings: coreBuildings.length,
    },
  };
}

// Helper: dynamically import ESM from a path
// (deprecated — use inline import() instead)
async function requireJS(path) {
  return import("file:///" + path);
}

// ---- Main --------------------------------------------------------------------

async function main() {
  mkdirSync(KIT, { recursive: true });

  const style = buildStyleManifest();
  writeFileSync(join(KIT, "style.json"), JSON.stringify(style, null, 2));
  log("wrote style.json (" + JSON.stringify(style).length + " bytes)");

  const families = await buildFamiliesManifest();
  writeFileSync(join(KIT, "families.json"), JSON.stringify(families, null, 2));
  log("wrote families.json (" + JSON.stringify(families).length + " bytes)");

  log("kit build complete");
}

main().catch(err => {
  console.error("[kit] error:", err.message);
  process.exit(1);
});
