/**
 * @file build.test.ts
 * @description CITY-PACKAGE-R001.2: one build produces the engine, the source
 * and the embed. The engine keeps `three` external; the embed bundles it.
 */
// spec: CITY-PACKAGE-R001.2, CITY-PACKAGE-R004.3
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { build } from 'vite'
import { describe, expect, it } from 'vitest'
import { ensureBuilt, walk } from '../support/build'
import { REPO_ROOT } from '../support/kit'

const bare = (text: string, name: string): boolean =>
  new RegExp(`(?:from|import)\\s*["']${name}(?:/[^"']*)?["']`).test(text)

/** What a production build must not hold: a mark in the built text, and the tool it belongs to. */
const DEVELOPMENT_TOOLS: readonly (readonly [string, string])[] = [
  ['city-debug', 'the Debug section'],
  ['createDebugSection', 'the Debug section'],
  ["'F4'", 'the Debug key'],
  ['"F4"', 'the Debug key'],
  ['hud === "debug"', 'the hud=debug address'],
  ['runDebug', 'the debug commands'],
  ['debugSample', 'the debug sample of getDebug'],
  ['selectionMapping', 'the debug sample of getDebug'],
  ['selectFixture', 'the sandbox command selectFixture'],
  ['markTrace', 'the sandbox command markTrace'],
  ['stepPaused', 'the sandbox command stepPaused'],
  ['city_debug', 'the browser model tools'],
  ['registerDevTools', 'the browser model tools'],
  ['window.__cityFidelity = handle', 'the fidelity handle'],
  ['arboraCityHandle', 'the page handle'],
]

/** The modules that are development tools as a whole. */
const DEVELOPMENT_MODULES = /(^|\/)(debug|debugCommands|devTools)\.js$/

function developmentToolsIn(file: string, text: string): string[] {
  const marks = DEVELOPMENT_TOOLS.filter(([mark]) => text.includes(mark)).map(([, tool]) => `${file}: ${tool}`)
  return DEVELOPMENT_MODULES.test(file) ? [...marks, `${file}: a development module`] : marks
}

describe('the one build', () => {
  // spec: CITY-PACKAGE-R001.2
  it('engine_bundle_externalizes_three_and_embed_bundles_it', () => {
    const dist = ensureBuilt()
    // `dist/engine/index.js` re-exports modules that hold the imports, because modules are preserved.
    const engineFiles = walk(join(dist, 'engine')).filter((f) => f.endsWith('.js'))
    const engineImportsThree = engineFiles.some((f) => bare(readFileSync(join(dist, 'engine', f), 'utf8'), 'three'))
    expect(engineImportsThree).toBe(true)
    expect(readFileSync(join(dist, 'engine', 'index.js'), 'utf8')).toContain('./core/runtime.js')
    const schemas = readFileSync(join(dist, 'source', 'schemas.js'), 'utf8')
    expect(bare(schemas, 'zod')).toBe(true)

    const embed = readFileSync(join(dist, 'embed', 'arbora-city.js'), 'utf8')
    expect(bare(embed, 'three')).toBe(false)
    expect(bare(embed, 'zod')).toBe(false)
    // The handle is a development aid: the built embed holds no `arboraCityHandle` (CITY-PACKAGE-R004.3).
    expect(embed).not.toContain('arboraCityHandle')
    const page = readFileSync(join(dist, 'embed', 'index.html'), 'utf8')
    expect(page).toContain('src="./arbora-city.js"')
    expect(page).toContain('href="./arbora-city.css"')
    // The simulation worker is the one separate asset (CITY-PACKAGE-R001.2), with the pool worker of the threaded
    // Jolt module beside it, which the module starts by URL (CITY-ARCH-R020.9).
    const files = walk(join(dist, 'embed')).sort()
    const assets = /^assets\/(sim\.worker|jolt-physics\.multithread\.wasm)-[\w-]+\.js$/
    expect(files.filter((f) => !assets.test(f))).toEqual(['arbora-city.css', 'arbora-city.js', 'index.html'])
    expect(files.filter((f) => /^assets\/sim\.worker-[\w-]+\.js$/.test(f))).toHaveLength(1)
    expect(files.filter((f) => /^assets\/jolt-physics\.multithread\.wasm-[\w-]+\.js$/.test(f))).toHaveLength(1)
    expect(files).toHaveLength(5)
  })

  // spec: CITY-PACKAGE-R001.2
  it('the_packed_file_holds_no_test_source', () => {
    ensureBuilt()
    const out = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
    const packed = (JSON.parse(out) as { files: { path: string }[] }[])[0].files.map((f) => f.path)
    expect(packed).toContain('dist/engine/index.js')
    expect(packed.filter((path) => /(^|\/)(tests?|__tests__|__mocks__|fixtures)\/|\.(test|spec)\.|(^|\/)test-\d+\./.test(path))).toEqual([])
  })

  // spec: CITY-CONTROL-R004.4, CITY-PERF-R011.6
  it('the_built_files_hold_no_development_tool', () => {
    const dist = ensureBuilt()
    const built = walk(dist).filter((f) => /\.(js|html)$/.test(f) && !f.startsWith('upstream/'))
    expect(built.length).toBeGreaterThan(100)
    const found = built.flatMap((file) => developmentToolsIn(file, readFileSync(join(dist, file), 'utf8')))
    expect(found).toEqual([])
    // The check sees each tool when a built file holds it.
    for (const [mark] of DEVELOPMENT_TOOLS) expect(developmentToolsIn('planted.js', `const planted = ${mark}`), mark).not.toEqual([])
    expect(developmentToolsIn('engine/core/debug.js', '')).not.toEqual([])
  })

  // spec: CITY-PACKAGE-R001.2
  it('a_host_bundle_ships_the_simulation_worker', async () => {
    const dist = ensureBuilt()
    const scripts = walk(dist).filter((f) => f.endsWith('.js'))
    const named: string[] = []
    for (const file of scripts) {
      const text = readFileSync(join(dist, file), 'utf8')
      // A path from the root exists only on a host that happens to serve this package's files there.
      expect(text, file).not.toMatch(/["'`]\/assets\//)
      if (file.startsWith('embed/')) continue
      for (const m of text.matchAll(/new Worker\(\s*new URL\(["']([^"']+)["'],\s*import\.meta\.url\)/g)) {
        expect(existsSync(join(dist, dirname(file), m[1])), `${file} -> ${m[1]}`).toBe(true)
        named.push(m[1])
      }
    }
    expect(named.some((f) => /sim\.worker-[\w-]+\.js$/.test(f))).toBe(true)

    const host = mkdtempSync(join(tmpdir(), 'arbora-city-host-'))
    try {
      const modules = join(host, 'node_modules')
      mkdirSync(join(modules, '@knuckles-team'), { recursive: true })
      symlinkSync(REPO_ROOT, join(modules, '@knuckles-team', 'arbora-city'), 'dir')
      writeFileSync(join(host, 'package.json'), '{"type":"module"}')
      writeFileSync(join(host, 'main.js'), "import { mountCity } from '@knuckles-team/arbora-city/engine'\nglobalThis.mountCity = mountCity\n")
      writeFileSync(join(host, 'index.html'), '<script type="module" src="./main.js"></script>')
      await build({ root: host, configFile: false, logLevel: 'silent', worker: { format: 'es' }, build: { outDir: 'out', minify: false } })
      const emitted = walk(join(host, 'out', 'assets'))
      expect(emitted.filter((f) => /^sim\.worker-[\w-]+\.js$/.test(f))).toHaveLength(1)
      expect(emitted.filter((f) => /^jolt-physics\.multithread\.wasm-[\w-]+\.js$/.test(f)).length).toBeGreaterThan(0)
    } finally {
      rmSync(host, { recursive: true, force: true })
    }
  }, 300_000)

  it('writes the bin with a node shebang and the data files the exports map names', () => {
    const dist = ensureBuilt()
    expect(readFileSync(join(dist, 'bin', 'fetch-kit.js'), 'utf8').startsWith('#!/usr/bin/env node\n')).toBe(true)
    expect(walk(dist)).toEqual(expect.arrayContaining(['source/operations.json', 'engine/city.css', 'engine/index.d.ts', 'source/index.d.ts']))
  })
})
