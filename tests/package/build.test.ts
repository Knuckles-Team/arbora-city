/**
 * @file build.test.ts
 * @description CITY-PACKAGE-R001.2: one build produces the engine, the source
 * and the embed. The engine keeps `three` external; the embed bundles it.
 */
// spec: CITY-PACKAGE-R001.2, CITY-PACKAGE-R004.3
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ensureBuilt, walk } from '../support/build'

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

  it('writes the bin with a node shebang and the data files the exports map names', () => {
    const dist = ensureBuilt()
    expect(readFileSync(join(dist, 'bin', 'fetch-kit.js'), 'utf8').startsWith('#!/usr/bin/env node\n')).toBe(true)
    expect(walk(dist)).toEqual(expect.arrayContaining(['source/operations.json', 'engine/city.css', 'engine/index.d.ts', 'source/index.d.ts']))
  })
})
