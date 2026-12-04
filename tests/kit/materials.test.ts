// @vitest-environment jsdom
/**
 * @file materials.test.ts
 * @description CITY-KIT-R023: the material catalog, the pinned bake, KTX2 binding and the refusals.
 */
// spec: CITY-KIT-R023.1
// spec: CITY-KIT-R023.2
// spec: CITY-KIT-R023.3
// spec: CITY-KIT-R023.4
// spec: CITY-KIT-R023.5
// spec: CITY-KIT-R023.7
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Document, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { MeshoptDecoder } from 'meshoptimizer'
import { Texture } from 'three'
import { describe, expect, it } from 'vitest'
import { KitBuildMachine } from '../../kit/buildMachine.mjs'
import { compressGlb } from '../../kit/compress.mjs'
import { encodeMaterials, readMaps, toktxBinary } from '../../kit/materials.mjs'
import { bakeMaterials, loadMaterials, mapFiles, materialMakerBinary, runExport, textureMiB } from '../../scripts/kit-materials.mjs'
import { createKitLoader, loadFamily } from '../../src/engine/kit/load'
import { png } from '../support/png'
import { REPO_ROOT } from '../support/kit'

const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex')

/** A scratch repo root with the real style and a one-material catalog of the given size. */
function fixtureRoot(sizePx: number, materialClass = 'masonry'): string {
  const root = mkdtempSync(join(tmpdir(), 'mat-'))
  mkdirSync(join(root, 'kit', 'materials'), { recursive: true })
  cpSync(join(REPO_ROOT, 'kit', 'style'), join(root, 'kit', 'style'), { recursive: true })
  cpSync(join(REPO_ROOT, 'kit', 'materials', 'masonry-brick-floor.ptex'), join(root, 'kit', 'materials', 'masonry-brick-floor.ptex'))
  cpSync(join(REPO_ROOT, 'kit', 'material-maker.lock.json'), join(root, 'kit', 'material-maker.lock.json'))
  writeFileSync(
    join(root, 'kit', 'materials', 'materials.json'),
    JSON.stringify({ materials: [{ id: 'masonry-brick-floor', ptex: 'masonry-brick-floor.ptex', materialClass, sizePx, maps: ['albedo', 'normal', 'orm'] }] }),
  )
  return root
}

/** A launcher that writes the given files (name to side) in place of the real tool. */
const fakeTool = (files: Record<string, number>) => ({
  runOptions: {
    settleMs: 300,
    launch: (_cmd: string, args: string[]) => {
      const dir = args[args.indexOf('-o') + 1]
      mkdirSync(dir, { recursive: true })
      for (const [name, side] of Object.entries(files)) writeFileSync(join(dir, name), png(side))
      return { pid: undefined, on: (ev: string, cb: () => void) => (ev === 'exit' ? setTimeout(cb, 0) : undefined) } as never
    },
  },
})

describe('CITY-KIT-R023.1 catalog', () => {
  it('catalog_shape_and_budget', () => {
    const materials = loadMaterials(REPO_ROOT)
    expect(materials.length).toBeGreaterThan(0)
    for (const m of materials) {
      expect(existsSync(join(REPO_ROOT, 'kit', 'materials', m.ptex))).toBe(true)
      expect([512, 1024]).toContain(m.sizePx)
      expect(m.maps).toEqual(['albedo', 'normal', 'orm'])
    }
    expect(materials.length).toBeLessThanOrEqual(24)
    expect(textureMiB(materials)).toBeLessThanOrEqual(48)
    for (const f of ['material-maker.lock.json', 'ktx.lock.json']) {
      const lock = JSON.parse(readFileSync(join(REPO_ROOT, 'kit', f), 'utf8'))
      expect(lock.sha256).toMatch(/^[0-9a-f]{64}$/)
      expect(lock.url).toMatch(/^https:\/\//)
    }
    expect(JSON.parse(readFileSync(join(REPO_ROOT, 'kit', 'material-maker.lock.json'), 'utf8')).version).toBe('1.8')
    // a size of 2048 and an unknown class refuse BAD_ARGUMENT
    expect(() => loadMaterials(fixtureRoot(2048))).toThrow(/BAD_ARGUMENT/)
    expect(() => loadMaterials(fixtureRoot(1024, 'unobtainium'))).toThrow(/BAD_ARGUMENT/)
    expect(loadMaterials(fixtureRoot(512))).toHaveLength(1)
  })
})

describe('CITY-KIT-R023.4 refusals', () => {
  it('bad_digest_missing_map_and_size_refuse', async () => {
    // a flipped archive byte refuses MATERIAL_TOOL_DIGEST (no download: the archive is already in the cache)
    const cache = mkdtempSync(join(tmpdir(), 'mm-cache-'))
    const lock = JSON.parse(readFileSync(join(REPO_ROOT, 'kit', 'material-maker.lock.json'), 'utf8'))
    const dir = join(cache, `material-maker-${lock.version}-${lock.sha256.slice(0, 12)}`)
    mkdirSync(dir)
    writeFileSync(join(dir, lock.url.split('/').pop()), Buffer.from('not the pinned archive'))
    const previous = process.env.KIT_TOOLS_CACHE
    const machine = new KitBuildMachine()
    process.env.KIT_TOOLS_CACHE = cache
    try {
      delete process.env.KIT_MATERIAL_MAKER
      await expect(materialMakerBinary(REPO_ROOT)).rejects.toThrow(/MATERIAL_TOOL_DIGEST/)
      writeFileSync(join(dir, lock.url.split('/').pop()), Buffer.from('not the pinned archive')) // the digest check removed the first one
      await expect(bakeMaterials({ root: fixtureRoot(1024), out: mkdtempSync(join(tmpdir(), 'o-')), machine })).rejects.toThrow(/MATERIAL_TOOL_DIGEST/)
      expect(machine.state).toBe('Failed')
    } finally {
      if (previous === undefined) delete process.env.KIT_TOOLS_CACHE
      else process.env.KIT_TOOLS_CACHE = previous
    }
    // an export without `_orm.png` refuses MATERIAL_EXPORT_INCOMPLETE
    const root = fixtureRoot(1024)
    const m3 = new KitBuildMachine()
    await expect(
      bakeMaterials({ root, out: mkdtempSync(join(tmpdir(), 'o-')), machine: m3, bin: 'fake', ...fakeTool({ 'x_albedo.png': 1024, 'x_normal.png': 1024 }) }),
    ).rejects.toThrow(/MATERIAL_EXPORT_INCOMPLETE.*orm/)
    expect(m3.state).toBe('Failed')
    // a 1000-pixel map refuses MATERIAL_SIZE_MISMATCH
    const m4 = new KitBuildMachine()
    await expect(
      bakeMaterials({ root, out: mkdtempSync(join(tmpdir(), 'o-')), machine: m4, bin: 'fake', ...fakeTool({ 'x_albedo.png': 1024, 'x_normal.png': 1000, 'x_orm.png': 1024 }) }),
    ).rejects.toThrow(/MATERIAL_SIZE_MISMATCH.*normal.*1000/)
    expect(m4.state).toBe('Failed')
    // the suffix mapping and a complete export
    const out = mkdtempSync(join(tmpdir(), 'o-'))
    const ok = await runExport('fake', 'x.ptex', join(out, 'raw'), fakeTool({ 'a_albedo.png': 8, 'a_normal.png': 8, 'a_orm.png': 8 }).runOptions)
    expect(Object.keys(ok).sort()).toEqual(['albedo', 'normal', 'orm'])
    expect(Object.keys(mapFiles(join(out, 'raw'))).sort()).toEqual(['albedo', 'normal', 'orm'])
  }, 120_000)
})

const toktx = process.env.KIT_TOKTX !== undefined
describe.skipIf(!toktx)('CITY-KIT-R023.3 KTX2 binding', () => {
  it('bound_families_carry_three_ktx2_maps', async () => {
    const out = mkdtempSync(join(tmpdir(), 'ktx-'))
    mkdirSync(join(out, 'raw'))
    const baked = { 'masonry-brick-floor': Object.fromEntries(['albedo', 'normal', 'orm'].map((m) => [m, join(out, 'raw', `${m}.png`)])) }
    for (const f of Object.values(baked['masonry-brick-floor'])) writeFileSync(f, png(64, true))
    const lock = encodeMaterials(await toktxBinary(), out, baked)
    expect(lock).toHaveLength(3)
    expect(lock[0]).toMatchObject({ id: 'masonry-brick-floor', width: 64, height: 64 })
    expect(JSON.parse(readFileSync(join(out, 'materials', 'maps.lock.json'), 'utf8'))).toEqual(lock)
    // a family with UVs
    const doc = new Document()
    const buf = doc.createBuffer()
    const prim = doc
      .createPrimitive()
      .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0])).setBuffer(buf))
      .setAttribute('TEXCOORD_0', doc.createAccessor().setType('VEC2').setArray(new Float32Array([0, 0, 1, 0, 0, 1])).setBuffer(buf))
      .setMaterial(doc.createMaterial('m'))
    const node = doc.createNode('fx.lod0').setMesh(doc.createMesh('fx.lod0').addPrimitive(prim))
    doc.createScene().addChild(node)
    const raw = await new NodeIO().writeBinary(doc)
    const bound = await compressGlb(raw, { maps: readMaps(out, 'masonry-brick-floor') })
    const unbound = await compressGlb(raw)
    const read = (b: Uint8Array) => new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder }).readBinary(b)
    const bd = await read(bound)
    expect(bd.getRoot().listExtensionsUsed().map((e) => e.extensionName)).toContain('KHR_texture_basisu')
    expect(bd.getRoot().listTextures()).toHaveLength(3)
    expect(bd.getRoot().listTextures().every((t) => t.getMimeType() === 'image/ktx2')).toBe(true)
    const m = bd.getRoot().listMaterials()[0]
    expect([m.getBaseColorTexture(), m.getNormalTexture(), m.getOcclusionTexture(), m.getMetallicRoughnessTexture()].every(Boolean)).toBe(true)
    expect((await read(unbound)).getRoot().listTextures()).toHaveLength(0)
    // the engine hands each of the three maps to its KTX2 loader
    const asked: string[] = []
    const loader = createKitLoader()
    loader.setKTX2Loader({
      load: (url: string, onLoad: (t: Texture) => void) => {
        asked.push(url)
        onLoad(new Texture())
      },
      loadAsync: async (url: string) => {
        asked.push(url)
        return new Texture()
      },
    } as never)
    const ab = new Uint8Array(bound).buffer as ArrayBuffer
    const gltf = await loadFamily(ab, loader)
    expect(gltf.scene.children.length).toBeGreaterThan(0)
    expect(asked).toHaveLength(3)
    // the lock digest is of the encoded file
    expect(sha(readMaps(out, 'masonry-brick-floor').albedo)).toBe(lock[0].ktx2Sha256)
  }, 300_000)
})

const bake = process.env.KIT_MATERIAL_MAKER !== undefined && process.env.DISPLAY !== undefined
describe.skipIf(!bake)('CITY-KIT-R023.7 pinned bake on a GPU host', () => {
  it('two_bakes_are_byte_identical', async () => {
    const digests: Record<string, string>[] = []
    for (let run = 0; run < 2; run++) {
      const out = mkdtempSync(join(tmpdir(), 'bake-'))
      const baked = await bakeMaterials({ out, runOptions: { software: false } })
      const d: Record<string, string> = {}
      for (const [id, files] of Object.entries(baked)) {
        const m = loadMaterials(REPO_ROOT).find((x) => x.id === id)!
        for (const [map, file] of Object.entries(files)) {
          const bytes = readFileSync(file)
          expect(bytes.readUInt32BE(16), `${id} ${map} width`).toBe(m.sizePx)
          expect(bytes.readUInt32BE(20), `${id} ${map} height`).toBe(m.sizePx)
          d[`${id}.${map}`] = sha(bytes)
        }
      }
      digests.push(d)
    }
    expect(Object.keys(digests[0])).toHaveLength(3)
    expect(digests[1]).toEqual(digests[0])
  }, 600_000)
})
