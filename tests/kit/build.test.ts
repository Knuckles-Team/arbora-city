/**
 * @file build.test.ts
 * @description CITY-KIT-R022.4: the build runs export, LOD, meshlets, compression, catalog in order.
 */
// spec: CITY-KIT-R022.4
// spec: CITY-KIT-R013
// spec: CITY-KIT-R024.5
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'
import { builtKit, kitAvailable } from '../support/builtKit'

describe.skipIf(!kitAvailable)('CITY-KIT-R022.4 step order', () => {
  it('steps_run_in_order', async () => {
    const { report } = await builtKit()
    expect(report.steps).toEqual(['export', 'lod', 'meshlets', 'compress', 'vfx', 'catalog'])
    expect(Object.keys(report.families).length).toBeGreaterThan(0)
    for (const f of Object.values(report.families)) expect(f.steps).toEqual(['export', 'lod', 'meshlets', 'compress', 'catalog'])
  }, 300_000)
})

describe.skipIf(!kitAvailable)('CITY-KIT-R024.5 effects wiring', () => {
  it('effects_pack_before_the_catalog', async () => {
    const { report, dir } = await builtKit()
    expect(report.steps.indexOf('vfx')).toBeGreaterThan(report.steps.indexOf('compress'))
    expect(report.steps.indexOf('vfx')).toBeLessThan(report.steps.indexOf('catalog'))
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
    const listed = JSON.parse(readFileSync(join(REPO_ROOT, 'kit', 'vfx', 'effects.json'), 'utf8')).effects.map((e: { id: string }) => e.id)
    expect(catalog.effects.map((e: { id: string }) => e.id)).toEqual(listed)
    const lock = JSON.parse(readFileSync(join(dir, 'assets.lock.json'), 'utf8')) as { file: string }[]
    for (const id of listed) expect(lock.some((l) => l.file.startsWith(`vfx/${id}/`))).toBe(true)
  }, 300_000)
})

describe('CITY-KIT-R013 review only', () => {
  it('no_build_step_opens_a_socket', () => {
    // the build sources: the headless entry, the stage modules and library, the node steps and scripts
    const kit = readdirSync(join(REPO_ROOT, 'kit')).filter((f) => /^(build|kitlib|style|catalog|validate|stage\d\d_.*)\.py$|\.mjs$/.test(f))
    const scripts = readdirSync(join(REPO_ROOT, 'scripts')).filter((f) => /^(kit-.*|gltf-validate)\.mjs$/.test(f))
    const sources = [...kit.map((f) => join('kit', f)), ...scripts.map((f) => join('scripts', f))]
    expect(sources.length).toBeGreaterThan(20)
    const socket = /\bimport socket\b|\bsocket\.|\bfrom socket\b|blendermcp|addon_enable|\bnet\.(connect|createServer)|\bcreateServer\b|\bWebSocket\b|\bhttp\.server\b/
    for (const f of sources) expect(readFileSync(join(REPO_ROOT, f), 'utf8'), f).not.toMatch(socket)
  })
})
