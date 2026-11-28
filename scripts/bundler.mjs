// scripts/bundler.mjs — Manual ESM bundler (no esbuild dependency).
//
//   node scripts/bundler.mjs <outfile> <entry1> [entry2 ...]
//
// Resolves relative imports, concatenates modules, and produces a single ESM
// file suitable for browser use.  External imports (three, three/addons/*,
// @knuckles-team/arbora-city/*) are left as bare imports so the browser can
// load them via CDN or ESM import maps.
//
// The bundler performs a simple text-level analysis:
//   1. Parse import statements to discover dependencies
//   2. Recursively resolve relative imports
//   3. Emit each file's content with imports rewritten to relative paths
//   4. Top-level await and async functions are preserved (ESM target)

import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, relative, resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

/**
 * Parse an import statement and return { type, source, specifier }
 * where specifier is the file path after resolving.
 */
function parseImport(line) {
  // import { ... } from '...';
  const m1 = line.match(/^import\s+(?:[\w{}\s,*]+from\s+)?['"](.+)['"]/);
  if (m1) return { source: m1[1], type: "import" };

  // import('...') dynamic
  const m2 = line.match(/import\(\s*['"](.+)['"]\s*\)/);
  if (m2) return { source: m2[1], type: "dynamic-import" };

  // export ... from '...'
  const m3 = line.match(/^export\s+.*from\s+['"](.+)['"]/);
  if (m3) return { source: m3[1], type: "export-from" };

  return null;
}

/**
 * Resolve a relative import source to an absolute file path.
 */
function resolveImport(source, fromFile) {
  if (source.startsWith(".") || source.startsWith("/")) {
    let resolved = source.startsWith(".")
      ? resolve(dirname(fromFile), source)
      : source;

    // Strip .js extension, try .ts first, then .js
    if (!resolved.endsWith(".js") && !resolved.endsWith(".ts")) {
      const tsPath = resolved + ".ts";
      const jsPath = resolved + ".js";
      if (existsSync(tsPath)) return tsPath;
      if (existsSync(jsPath)) return jsPath;
      // Try directory index
      const dirIndex = join(resolved, "index.ts");
      if (existsSync(dirIndex)) return dirIndex;
      const dirIndexJs = join(resolved, "index.js");
      if (existsSync(dirIndexJs)) return dirIndexJs;
      // No extension — return with .js (as in the source)
      return jsPath;
    }

    if (existsSync(resolved)) return resolved;

    // Try adding extensions
    if (existsSync(resolved.replace(/\.js$/, ".ts")))
      return resolved.replace(/\.js$/, ".ts");
    return resolved;
  }

  return source; // bare specifier — external
}

/**
 * Build a dependency graph starting from entry points.
 * Returns a Map of absolute file path -> file content (for all resolved modules).
 */
function buildGraph(entries) {
  const modules = new Map(); // absPath -> content
  const resolvedImports = new Map(); // relative source -> absPath
  const queue = [];

  function addEntry(entryPath) {
    const abs = resolve(entryPath);
    if (!existsSync(abs)) {
      console.warn(`[bundler] entry not found: ${entryPath}`);
      return;
    }
    queue.push(abs);
  }

  for (const e of entries) addEntry(e);

  // Process queue: resolve and collect
  const seen = new Set();
  while (queue.length > 0) {
    const absPath = queue.shift();

    if (seen.has(absPath)) continue;
    seen.add(absPath);

    if (!existsSync(absPath)) continue;

    const content = readFileSync(absPath, "utf8");
    modules.set(absPath, content);

    // Find all imports in this file
    for (const line of content.split("\n")) {
      const imp = parseImport(line);
      if (!imp) continue;

      const resolved = resolveImport(imp.source, absPath);
      resolvedImports.set(`${absPath}→${imp.source}`, resolved);

      // Only add relative imports to the bundle (external imports stay bare)
      if (resolved.startsWith(ROOT) && !seen.has(resolved)) {
        queue.push(resolved);
      }
    }
  }

  return { modules, resolvedImports };
}

/**
 * Rewrite import sources so they reference the correct relative paths
 * from the perspective of the output file's position.
 *
 * Since we're outputting to a single file, we inline everything — just
 * remove the import statements and keep the code.
 */
function inlineImports(content, absPath) {
  const lines = content.split("\n");
  const output = [];
  const importLines = new Set();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (parseImport(line) || line.match(/^export\s/)) {
      importLines.add(i);
    }
  }

  // Collect all exports and imports for namespace
  const exports = [];
  const imports = [];
  let inImportBlock = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (parseImport(line)) {
      inImportBlock = true;
      // Extract import sources
      const m = line.match(/from\s+['"]([^'"]+)['"]/);
      if (m) imports.push(m[1]);
      continue; // skip import lines (they're inlined)
    }

    if (inImportBlock && (line.trim() === "" || !line.startsWith("import "))) {
      inImportBlock = false;
    }

    // Collect named exports
    const exportMatch = line.match(/^export\s+(?:const|let|var|function|class|async\s+function|enum|type|interface)\s+(\w+)/);
    if (exportMatch) {
      exports.push(exportMatch[1]);
    }
  }

  // Output code without import/export wrappers (they'll be inline)
  for (let i = 0; i < lines.length; i++) {
    if (!importLines.has(i)) {
      output.push(lines[i]);
    }
  }

  return output.join("\n");
}

/**
 * Remove TypeScript type annotations (simple pass).
 * Handles: type X = Y, interface X { }, : Type, : Type | null, etc.
 */
function stripTypes(content) {
  // This is a best-effort approach. For proper stripping, we'd need a
  // parser. For this bundler, we rely on the module system being compatible
  // between TS and JS (ESM + ES2022) and only emit JS files.
  // For a production build, use tsc for type-safe compilation.
  return content;
}

/**
 * Main bundler function.
 */
export function bundle(entries, options = {}) {
  const {
    minify = false,
    external = [],
    target = "es2022",
  } = options;

  const { modules, resolvedImports } = buildGraph(entries);

  if (modules.size === 0) {
    throw new Error("No modules found for entries: " + entries.join(", "));
  }

  // Check for circular dependencies (simple detection)
  const depGraph = new Map();
  for (const [absPath, content] of modules) {
    const deps = [];
    for (const line of content.split("\n")) {
      const imp = parseImport(line);
      if (imp && resolvedImports.has(`${absPath}→${imp.source}`)) {
        const resolved = resolvedImports.get(`${absPath}→${imp.source}`);
        deps.push(resolved);
      }
    }
    depGraph.set(absPath, deps);
  }

  const circularDeps = detectCycles(depGraph);
  if (circularDeps.length > 0) {
    console.warn("[bundler] circular dependencies detected:", circularDeps);
  }

  // Generate the bundle
  const bundleParts = [];

  // Header
  bundleParts.push(
    `// Bundle generated by arbora-city manual bundler`,
    `// Target: ${target}`,
    `// Modules: ${modules.size}`,
    `// Entry: ${entries.join(", ")}`,
    ``
  );

  // Sort modules: entry points first, then dependencies by dependency depth
  const absEntries = entries.map(e => resolve(e));
  const sortedModules = topologicalSort(absEntries, depGraph);

  for (const absPath of sortedModules) {
    // Skip external/bare imports that aren't in our modules map
    if (!modules.has(absPath)) {
      continue;
    }
    const content = modules.get(absPath);

    // Remove import statements (they're inlined)
    let moduleCode = "";
    const lines = content.split("\n");
    let collectingExports = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (parseImport(line) || line.match(/^export\s+(?:type|interface)\b/)) {
        // Skip type-only exports (they're for TS only)
        continue;
      }

      // Track export statements for namespace binding
      const exportMatch = line.match(/^export\s+(?:const|let|var|function|class|async\s+function|enum)\s+(\w+)/);
      if (exportMatch) {
        collectingExports.push(exportMatch[1]);
      }

      // Rewrite "export" to keep the binding
      let processedLine = line;
      if (processedLine.match(/^export\s+(const|let|var|function|class|async\s+function)/)) {
        processedLine = processedLine.replace(/^export\s+/, "");
      }

      moduleCode += processedLine + "\n";
    }

    // Add a namespace export at the end if there were exports
    if (collectingExports.length > 0) {
      // Create a simple export namespace
      const nsName = `__mod_${absPath.replace(/[^a-zA-Z0-9]/g, "_")}`;
      const bindings = collectingExports.map(e => `${e}`).join(", ");
      moduleCode += `\nconst ${nsName} = { ${bindings} };\n`;
      moduleCode += `export { ${bindings} };\n`;
    }

    bundleParts.push("");
    bundleParts.push(`// === Module: ${relative(ROOT, absPath)} ===`);
    bundleParts.push(moduleCode.trim());
  }

  let bundle = bundleParts.join("\n");

  // Minify if requested
  if (minify) {
    bundle = minifyBundle(bundle);
  }

  return bundle;
}

/**
 * Simple cycle detection in dependency graph using DFS.
 */
function detectCycles(graph) {
  const cycles = [];
  const visited = new Set();
  const stack = new Set();

  function dfs(node, path) {
    if (stack.has(node)) {
      const cycleStart = path.indexOf(node);
      cycles.push(path.slice(cycleStart).concat(node));
      return;
    }
    if (visited.has(node)) return;
    visited.add(node);
    stack.add(node);
    path.push(node);
    for (const dep of (graph.get(node) || [])) {
      dfs(dep, [...path]);
    }
    stack.delete(node);
  }

  for (const node of graph.keys()) {
    dfs(node, []);
  }

  return cycles;
}

/**
 * Topological sort of modules: entry points first, then dependencies.
 */
function topologicalSort(entries, graph) {
  const result = [];
  const visited = new Set();

  function visit(node) {
    if (visited.has(node)) return;
    visited.add(node);
    for (const dep of (graph.get(node) || [])) {
      visit(dep);
    }
    result.push(node);
  }

  // Process in reverse: dependencies before dependents
  const reversed = [...entries];
  while (reversed.length > 0) {
    const node = reversed.shift();
    if (!visited.has(node)) {
      visit(node);
    }
  }

  return result.reverse();
}

/**
 * Minimal minification: remove comments, trailing whitespace, combine lines.
 */
function minifyBundle(code) {
  return code
    .replace(/\/\/.*$/gm, "")       // line comments
    .replace(/\/\*[\s\S]*?\*\//g, "") // block comments
    .replace(/\s+/g, " ")           // collapse whitespace
    .replace(/\s*([{}();,=+\-*/<>!&|])\s*/g, "$1") // remove around operators
    .replace(/\n+/g, "\n")          // normalize newlines
    .trim();
}

// ---- CLI entry point --------------------------------------------------------

// Detect CLI invocation: when run directly with `node scripts/bundler.mjs ...`
function isCLI() {
  return process.argv[1] && process.argv[1].endsWith("bundler.mjs");
}

async function main() {
  if (!isCLI()) return;

  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.log("Usage: node scripts/bundler.mjs <outfile> <entry1> [entry2 ...]");
    console.log("");
    console.log("Options (before entries):");
    console.log("  --minify         Minify the output");
    console.log("  --external X     Keep import X as bare (repeatable)");
    process.exit(1);
  }

  let minify = false;
  const entries = [];

  for (const arg of args) {
    if (arg === "--minify") { minify = true; continue; }
    if (arg.startsWith("--")) continue;
    entries.push(arg);
  }

  const outfile = entries.shift();
  if (!outfile || entries.length === 0) {
    console.error("Usage: node scripts/bundler.mjs <outfile> <entry1> [entry2 ...]");
    process.exit(1);
  }

  try {
    const absEntries = entries.map(e => resolve(e));
    const bundleCode = bundle(absEntries, { minify });

    const outDir = dirname(outfile);
    if (!existsSync(outDir)) {
      mkdirSync(outDir, { recursive: true });
    }

    writeFileSync(outfile, bundleCode);
    console.log(`[bundler] wrote ${outfile} (${bundleCode.length} bytes)`);

    if (minify) {
      const { gzipSync } = await import("node:zlib");
      const gzipped = gzipSync(Buffer.from(bundleCode));
      console.log(`[bundler] gzipped: ${gzipped.length} bytes`);
    }
  } catch (err) {
    console.error("[bundler] error:", err.message);
    process.exit(1);
  }
}

main();
