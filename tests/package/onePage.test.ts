/**
 * @file onePage.test.ts
 * @description The planet world is the package's one page (CITY-PACKAGE-R001.5). The page that came before it, with its
 * own mount function, generator, layout and fixed river, is gone; this suite fails when any part of it, or a second
 * start page, comes back into the tree, the exports or the built files. `e2e/embed.browser.ts` proves in a browser that
 * the built page starts the planet world.
 */
// spec: CITY-PACKAGE-R001.5
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ensureBuilt, walk } from '../support/build'
import { REPO_ROOT } from '../support/kit'

/** Names only the removed page used: its mount, its simulation and its world. */
const RETIRED_NAMES = /\b(mountCity|createCityRuntime|CityHandle|arboraCityHandle|createDemoSource|fleetToConnectors|FLEET_SNAPSHOT|tickSim|bootCity|createCityScene|createSimHost|init2D|init3D|islandCoastPoint|generateIslandRoads|generateRegionalTiles|generateTerrainChunk|riverCentreAt|RIVER_HALF_WIDTH|ISLAND_SIZE)\b/

/** The modules that held it. None may return under its old path. */
const RETIRED_PATHS = [
  'src/embed/main.ts', 'src/embed/query.ts', 'src/engine/city.css', 'src/engine/core/runtime.ts', 'src/engine/core/sim.ts',
  'src/engine/core/terrain.ts', 'src/engine/core/waterways.ts', 'src/engine/core/ecosystem.ts', 'src/engine/core/render2d.ts',
  'src/engine/core/render3d.ts', 'src/engine/core/worldgen.ts', 'src/engine/core/worldgen.worker.ts', 'src/engine/core/layout.ts', 'src/engine/runtime/sim.worker.ts', 'src/engine/core/render3d/buildings.ts',
  'src/engine/core/render3d/river.ts', 'src/source/demo', 'universe-preview', 'vite.world.config.mjs',
]

/** The file without its comments: a kept library may still name the old caller in a remark. */
const code = (path: string): string => readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

const tracked = (...paths: string[]): string[] =>
  execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', ...paths], { cwd: REPO_ROOT, encoding: 'utf8' })
    .split('\n').filter((file) => file !== '' && existsSync(join(REPO_ROOT, file)))

describe('the one page of the package', () => {
  // spec: CITY-PACKAGE-R001.5
  it('the_removed_page_is_not_in_the_source', () => {
    for (const path of RETIRED_PATHS) expect(existsSync(join(REPO_ROOT, path)), path).toBe(false)
    const files = tracked('src', 'e2e', 'scripts').filter((file) => /\.(ts|mjs|css|html)$/.test(file))
    expect(files.length).toBeGreaterThan(100)
    for (const file of files) expect(code(join(REPO_ROOT, file)).match(RETIRED_NAMES)?.[0], file).toBeUndefined()
  })

  // spec: CITY-PACKAGE-R001.5
  it('one_start_page_loads_the_planet_world', () => {
    const pages = tracked().filter((file) => file.endsWith('.html') && !/^(pages|docs|kit|skills|specs|tests)\//.test(file))
    expect(pages).toEqual(['src/embed/index.html'])
    const page = readFileSync(join(REPO_ROOT, pages[0]), 'utf8')
    expect([...page.matchAll(/<script[^>]*src="([^"]+)"/g)].map((match) => match[1])).toEqual(['./host-buffer.ts', './world.ts'])
    expect(page).not.toMatch(/preview/i)
    // No seed is written into the page or its start module: a world is named by the address, the last visit or chance.
    const start = readFileSync(join(REPO_ROOT, 'src/embed/world.ts'), 'utf8')
    expect(start).toContain("from '../engine/planet/starter-world.js'")
    expect(start).not.toMatch(/\bseed\s*(?:=|\?\?|\|\|)\s*\d/i)
  })

  // spec: CITY-PACKAGE-R001.5
  it('the_exports_and_the_built_files_hold_the_planet_world_only', () => {
    const dist = ensureBuilt()
    const files = walk(dist)
    expect(files.filter((file) => file.endsWith('.html'))).toEqual(['embed/index.html'])
    for (const file of files.filter((name) => /\.(js|d\.ts|html)$/.test(name))) {
      expect(code(join(dist, file)).match(RETIRED_NAMES)?.[0], file).toBeUndefined()
    }
    const bundle = readFileSync(join(dist, 'embed/arbora-city.js'), 'utf8')
    for (const mark of ['starter-v1', 'planet-engine/terrain-v1.wasm', 'catalog.json']) expect(bundle, mark).toContain(mark)
  })
})
