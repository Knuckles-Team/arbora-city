/**
 * Encode baked maps to KTX2 with the pinned `toktx`, write `maps.lock.json`, and attach the maps to a
 * bound family's material with `KHR_texture_basisu` (CITY-KIT-R023.3, R023.5). The maps are the one path of
 * the kit: baked graphs and grown recipes alike (CITY-KIT-R026.7) — a grown map has no second path.
 */
// spec: CITY-KIT-R023.3
// spec: CITY-KIT-R023.5
// spec: CITY-KIT-R026.7
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { KHRTextureBasisu } from '@gltf-transform/extensions'
import { fetchPinned, ROOT } from '../scripts/kit-tools.mjs'
import { MAPS } from '../scripts/kit-materials.mjs'
import { pngSize } from './png.mjs'

const sha = (b) => createHash('sha256').update(b).digest('hex')

/** `toktx` arguments per map: albedo ETC1S q128 in sRGB; normal and orm UASTC level 2 in linear space; mipmaps. */
export const TOKTX_ARGS = {
  albedo: ['--encode', 'etc1s', '--qlevel', '128', '--assign_oetf', 'srgb'],
  normal: ['--encode', 'uastc', '--uastc_quality', '2', '--normal_mode', '--assign_oetf', 'linear'],
  orm: ['--encode', 'uastc', '--uastc_quality', '2', '--assign_oetf', 'linear'],
}

/** The pinned `toktx` and the library directory it needs. */
export async function toktxBinary(root = ROOT) {
  if (process.env.KIT_TOKTX) return { bin: process.env.KIT_TOKTX, lib: process.env.KIT_TOKTX_LIB }
  const lock = JSON.parse(readFileSync(join(root, 'kit', 'ktx.lock.json'), 'utf8'))
  const archive = await fetchPinned(lock, `ktx-${lock.version}`)
  const dir = join(dirname(archive), 'unpacked')
  const base = join(dir, `KTX-Software-${lock.version}-Linux-x86_64`)
  if (!existsSync(base)) {
    mkdirSync(dir, { recursive: true })
    if (spawnSync('tar', ['-xjf', archive, '-C', dir]).status !== 0) throw new Error('TOOL_UNPACK: tar failed on the KTX-Software archive')
  }
  return { bin: join(base, 'bin', 'toktx'), lib: join(base, 'lib') }
}

/** Encode one PNG to KTX2 bytes. */
export function encodeMap(tool, map, pngPath, outPath) {
  const r = spawnSync(tool.bin, ['--t2', ...TOKTX_ARGS[map], '--genmipmap', '--threads', '1', outPath, pngPath], {
    encoding: 'utf8',
    env: { ...process.env, ...(tool.lib ? { LD_LIBRARY_PATH: tool.lib } : {}) },
  })
  if (r.status !== 0) throw new Error(`KTX_ENCODE_FAILED: ${map}: ${r.stderr.slice(-500)}`)
  return readFileSync(outPath)
}

/**
 * Encode the baked maps of every material into `<out>/materials/<id>/<map>.ktx2` and write
 * `<out>/materials/maps.lock.json` as `{ id, map, sha256, width, height, ktx2Sha256 }[]`.
 */
export function encodeMaterials(tool, out, baked) {
  const lock = []
  for (const id of Object.keys(baked).sort()) {
    mkdirSync(join(out, 'materials', id), { recursive: true })
    for (const map of MAPS) {
      const png = readFileSync(baked[id][map])
      const size = pngSize(png)
      const ktx = encodeMap(tool, map, baked[id][map], join(out, 'materials', id, `${map}.ktx2`))
      lock.push({ id, map, sha256: sha(png), width: size.width, height: size.height, ktx2Sha256: sha(ktx) })
    }
  }
  writeFileSync(join(out, 'materials', 'maps.lock.json'), `${JSON.stringify(lock, null, 2)}\n`)
  return lock
}

/** The KTX2 maps of one material as `{ albedo, normal, orm }` bytes. */
export function readMaps(out, id) {
  return Object.fromEntries(MAPS.map((m) => [m, readFileSync(join(out, 'materials', id, `${m}.ktx2`))]))
}

/**
 * Bind `maps` to every material of a GLB document: base colour, normal, and one occlusion-roughness-metalness
 * texture used for both the occlusion and the metallic-roughness slots. Needs `TEXCOORD_0` on the primitives.
 */
export function attachMaps(doc, maps) {
  const ext = doc.createExtension(KHRTextureBasisu)
  ext.setRequired(true)
  const tex = (name, bytes) => doc.createTexture(name).setImage(new Uint8Array(bytes)).setMimeType('image/ktx2')
  const albedo = tex('albedo', maps.albedo)
  const normal = tex('normal', maps.normal)
  const orm = tex('orm', maps.orm)
  for (const mat of doc.getRoot().listMaterials()) {
    mat.setBaseColorTexture(albedo).setNormalTexture(normal).setOcclusionTexture(orm).setMetallicRoughnessTexture(orm)
    mat.setMetallicFactor(1).setRoughnessFactor(1)
  }
  return doc
}

