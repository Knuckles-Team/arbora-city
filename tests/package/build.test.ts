/**
 * @file build.test.ts
 * @description CITY-PACKAGE-R001.2: one build produces the engine, the source
 * and the embed. The engine keeps `three` external; the embed bundles it.
 */
// spec: CITY-PACKAGE-R001.2
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build } from 'vite'
import { describe, expect, it } from 'vitest'
import { ensureBuilt, walk } from '../support/build'
import { REPO_ROOT } from '../support/kit'

const bare = (text: string, name: string): boolean =>
  new RegExp(`(?:from|import)\\s*["']${name}(?:/[^"']*)?["']`).test(text)

describe('the one build', () => {
  // spec: CITY-PACKAGE-R001.2
  it('engine_bundle_externalizes_three_and_embed_bundles_it', () => {
    const dist = ensureBuilt()
    // `dist/engine/index.js` re-exports modules that hold the imports, because modules are preserved.
    const engineFiles = walk(join(dist, 'engine')).filter((f) => f.endsWith('.js'))
    const engineImportsThree = engineFiles.some((f) => bare(readFileSync(join(dist, 'engine', f), 'utf8'), 'three'))
    expect(engineImportsThree).toBe(true)
    expect(readFileSync(join(dist, 'engine', 'index.js'), 'utf8')).toContain('./planet/starter-world.js')
    const schemas = readFileSync(join(dist, 'source', 'schemas.js'), 'utf8')
    expect(bare(schemas, 'zod')).toBe(true)

    const embed = readFileSync(join(dist, 'embed', 'arbora-city.js'), 'utf8')
    expect(bare(embed, 'three')).toBe(false)
    expect(bare(embed, 'zod')).toBe(false)
    const page = readFileSync(join(dist, 'embed', 'index.html'), 'utf8')
    expect(page).toContain('src="./arbora-city.js"')
    expect(page).toContain('src="./host-buffer.js"')
    // The nebula worker is the one separate script; the host-event buffer (CITY-PACKAGE-R001.5) and the planet module
    // ship beside the page.
    const files = walk(join(dist, 'embed')).sort()
    const worker = files.filter((f) => /^assets\/nebula-worker-[\w-]+\.js$/.test(f))
    expect(worker).toHaveLength(1)
    expect(files.filter((f) => f !== worker[0])).toEqual(['arbora-city.js', 'host-buffer.js', 'index.html', 'planet-engine/THIRD_PARTY_NOTICES.md', 'planet-engine/terrain-v1.wasm'])
    expect(embed).toContain(worker[0])
  })

  // spec: CITY-PACKAGE-R001.2, CITY-PACKAGE-R001.4
  it('a_host_bundles_the_engine_functions', async () => {
    const dist = ensureBuilt()
    // A path from the root exists only on a host that happens to serve this package's files there.
    for (const file of walk(dist).filter((f) => f.endsWith('.js'))) {
      expect(readFileSync(join(dist, file), 'utf8'), file).not.toMatch(/["'`]\/assets\//)
    }
    const host = mkdtempSync(join(tmpdir(), 'arbora-city-host-'))
    try {
      const modules = join(host, 'node_modules')
      mkdirSync(join(modules, '@knuckles-team'), { recursive: true })
      symlinkSync(REPO_ROOT, join(modules, '@knuckles-team', 'arbora-city'), 'dir')
      writeFileSync(join(host, 'package.json'), '{"type":"module"}')
      writeFileSync(join(host, 'main.js'), "import { generateStarterSystem } from '@knuckles-team/arbora-city/engine'\nglobalThis.world = generateStarterSystem(7)\n")
      writeFileSync(join(host, 'index.html'), '<script type="module" src="./main.js"></script>')
      await build({ root: host, configFile: false, logLevel: 'silent', build: { outDir: 'out', minify: false } })
      const bundle = walk(join(host, 'out', 'assets')).filter((f) => f.endsWith('.js'))
      expect(bundle).toHaveLength(1)
      expect(readFileSync(join(host, 'out', 'assets', bundle[0]), 'utf8')).toContain('starter-v1')
    } finally {
      rmSync(host, { recursive: true, force: true })
    }
  }, 300_000)

  it('writes the bin with a node shebang and the data files the exports map names', () => {
    const dist = ensureBuilt()
    expect(readFileSync(join(dist, 'bin', 'fetch-kit.js'), 'utf8').startsWith('#!/usr/bin/env node\n')).toBe(true)
    expect(walk(dist)).toEqual(expect.arrayContaining(['source/operations.json', 'engine/index.d.ts', 'source/index.d.ts']))
  })
})
