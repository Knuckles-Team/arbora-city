/**
 * The meshopt pass (CITY-KIT-R010): dedup, instance, weld, reorder, quantize and the
 * meshopt encoder, writing `EXT_meshopt_compression` into each built GLB.
 *
 * A family with a meshlet sidecar (CITY-KIT-R022.3) keeps its vertex order: `weld` and
 * `reorder` renumber vertices, which would leave the sidecar's vertex indices pointing at
 * the wrong vertices, so those two steps are skipped for it.
 */
// spec: CITY-KIT-R010
import { Logger, NodeIO } from '@gltf-transform/core'
import { EXTMeshGPUInstancing, EXTMeshoptCompression, KHRMeshQuantization, KHRTextureBasisu } from '@gltf-transform/extensions'
import { dedup, instance, meshopt, quantize, reorder, tangents, weld } from '@gltf-transform/functions'
import { MeshoptEncoder } from 'meshoptimizer'
import { generateTangents } from 'mikktspace'
import { attachMaps } from './materials.mjs'

/** Compress one GLB; `keepVertexOrder` is true for a family with a meshlet sidecar; `maps` are the KTX2 maps of a bound family. */
export async function compressGlb(glb, { keepVertexOrder = false, maps = null } = {}) {
  await MeshoptEncoder.ready
  const io = new NodeIO()
    .registerExtensions([EXTMeshoptCompression, EXTMeshGPUInstancing, KHRMeshQuantization, KHRTextureBasisu])
    .registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
  const doc = await io.readBinary(glb)
  doc.setLogger(new Logger(Logger.Verbosity.SILENT))
  if (maps) attachMaps(doc, maps) // KHR_texture_basisu maps of a bound family (CITY-KIT-R023.3)
  // a family with a normal map carries its MikkTSpace tangents, so no viewer has to invent a tangent space
  const steps = [dedup(), instance({ min: 2 })]
  if (maps) steps.unshift(tangents({ generateTangents, overwrite: true }))
  if (!keepVertexOrder) steps.push(weld(), reorder({ encoder: MeshoptEncoder }))
  steps.push(quantize(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }))
  await doc.transform(...steps)
  return io.writeBinary(doc)
}
