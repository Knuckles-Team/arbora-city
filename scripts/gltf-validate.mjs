#!/usr/bin/env node
/**
 * Run the `gltf-validator` package over every GLB under a kit directory and print one JSON
 * array `{ file, errors, warnings, infos, messages }` (CITY-KIT-R011). Called by kit/validate.py.
 */
// spec: CITY-KIT-R011
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import validator from 'gltf-validator'
import { glbFiles } from './kit-build.mjs'

/**
 * gltf-validator 2.0.0-dev.3.10 (the newest release) cannot read a KTX2 image (CITY-KIT-R011 names the errors). The maps are checked by their own
 * section (check_materials, CITY-KIT-R023.5); for this one the texture references are taken out of a copy of the JSON chunk and the
 * geometry, materials, skins and extensions are validated as they are.
 */
function withoutKtx2(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const jsonLength = view.getUint32(12, true)
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength)))
  if (!json.extensionsUsed?.includes('KHR_texture_basisu')) return bytes
  delete json.textures
  delete json.images
  delete json.samplers
  for (const m of json.materials ?? []) {
    for (const holder of [m, m.pbrMetallicRoughness ?? {}]) {
      for (const key of ['baseColorTexture', 'metallicRoughnessTexture', 'normalTexture', 'occlusionTexture', 'emissiveTexture']) delete holder[key]
    }
  }
  json.extensionsUsed = json.extensionsUsed.filter((e) => e !== 'KHR_texture_basisu')
  json.extensionsRequired = (json.extensionsRequired ?? []).filter((e) => e !== 'KHR_texture_basisu')
  let text = JSON.stringify(json)
  while (new TextEncoder().encode(text).length % 4 !== 0) text += ' '
  const next = new TextEncoder().encode(text)
  const tail = bytes.subarray(20 + jsonLength)
  const out = new Uint8Array(20 + next.length + tail.length)
  out.set(bytes.subarray(0, 20))
  out.set(next, 20)
  out.set(tail, 20 + next.length)
  const dv = new DataView(out.buffer)
  dv.setUint32(8, out.length, true)
  dv.setUint32(12, next.length, true)
  return out
}

const dir = process.argv[2]
const out = []
for (const file of glbFiles(dir)) {
  const r = await validator.validateBytes(withoutKtx2(new Uint8Array(readFileSync(join(dir, file)))))
  out.push({
    file,
    errors: r.issues.numErrors,
    warnings: r.issues.numWarnings,
    infos: r.issues.numInfos,
    messages: r.issues.messages.filter((m) => m.severity < 2).map((m) => `${m.code}: ${m.message}`),
  })
}
process.stdout.write(`${JSON.stringify(out)}\n`)
