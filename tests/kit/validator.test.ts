/**
 * @file validator.test.ts
 * @description CITY-KIT-R011 and R022.6: the glTF validator, and the LOD and meshlet report sections.
 */
// spec: CITY-KIT-R011
// spec: CITY-KIT-R022.6
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Document, NodeIO } from '@gltf-transform/core'
import { describe, expect, it } from 'vitest'
import { compressGlb } from '../../kit/compress.mjs'
import { buildMeshlets } from '../../kit/meshlets.mjs'
import { kitStyle } from '../../src/engine/kit/style'
import { gridGlb } from '../support/glb'
import { py } from '../support/pyvalidate'

/** A kit directory holding `files` (relative path to bytes). */
function kitDir(files: Record<string, Uint8Array | string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'kit-val-'))
  for (const [rel, bytes] of Object.entries(files)) {
    mkdirSync(join(dir, rel, '..'), { recursive: true })
    writeFileSync(join(dir, rel), bytes)
  }
  return dir
}

describe('CITY-KIT-R011 glTF validator', () => {
  it('zero_errors_and_zero_warnings', async () => {
    const good = await compressGlb(await gridGlb('fx', 10, { bump: 0.05 }))
    const ok = py(kitDir({ 'prop/fx.glb': good }), 'v.check_gltf(out)')
    expect(ok.value.passed).toBe(true)
    expect(ok.value.files[0]).toMatchObject({ file: 'prop/fx.glb', errors: 0, warnings: 0 })
    // a fixture with an out-of-range index fails with the validator's message
    const doc = new Document()
    const buf = doc.createBuffer()
    const prim = doc
      .createPrimitive()
      .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0])).setBuffer(buf))
      .setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint16Array([0, 1, 9])).setBuffer(buf))
    doc.createScene().addChild(doc.createNode('bad').setMesh(doc.createMesh('bad').addPrimitive(prim)))
    const bad = py(kitDir({ 'prop/bad.glb': await new NodeIO().writeBinary(doc) }), 'v.check_gltf(out)')
    expect(bad.value.passed).toBe(false)
    expect(bad.value.files[0].errors).toBeGreaterThan(0)
    expect(bad.value.files[0].messages.join(' ')).toMatch(/ACCESSOR_INDEX_OOB|index/i)
  })

  it('lod_and_meshlet_sections_match_the_catalog', async () => {
    const out = mkdtempSync(join(tmpdir(), 'kit-lm-'))
    const glb = await gridGlb('tower', 40, { bump: 0.1 })
    const entry = (await buildMeshlets(glb, { id: 'tower', category: 'skyscraper' }, kitStyle, out))!
    const lod = [{ level: 1, triangles: 1900, budget: 2000, error: 0.02 }]
    writeFileSync(join(out, 'catalog.json'), JSON.stringify({ families: [{ id: 'tower', category: 'skyscraper', meshlets: entry }] }))
    writeFileSync(join(out, 'build-report.json'), JSON.stringify({ families: { tower: { lod } } }))
    expect(py(out, 'v.check_lod(out)').value.families.tower).toEqual(lod)
    const m = py(out, 'v.check_meshlets(out)')
    expect(m.value.families.tower).toEqual({ count: entry.count, bytes: entry.bytes, sha256: entry.sha256 })
    // an altered sidecar refuses KIT_DIGEST_MISMATCH
    const side = join(out, entry.file)
    const bytes = readFileSync(side)
    bytes[bytes.length - 1] ^= 0xff
    writeFileSync(side, bytes)
    const bad = py(out, 'v.check_meshlets(out)')
    expect(bad.ok).toBe(false)
    expect(bad.error).toContain('KIT_DIGEST_MISMATCH')
  })
})
