/**
 * Make an imported skinned source pass the glTF validator without touching its look (CITY-KIT-R018, CITY-KIT-R011).
 *
 * A source made outside the build may carry skin weights that do not sum to one and skinned meshes below a parent node.
 * A skinned mesh takes its pose from its skeleton, so the parent transform is ignored by every viewer; this step makes
 * that explicit: weights are scaled to sum to one, and each skinned node moves to the scene root with an identity
 * transform. Nothing else changes.
 */
// spec: CITY-KIT-R018
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { NodeIO } from '@gltf-transform/core'

/** Return the repaired GLB bytes. */
export async function repairSource(glb) {
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  const doc = await io.readBinary(glb)
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const weights = prim.getAttribute('WEIGHTS_0')
      if (!weights) continue
      const row = [0, 0, 0, 0]
      for (let v = 0; v < weights.getCount(); v++) {
        weights.getElement(v, row)
        const sum = row[0] + row[1] + row[2] + row[3]
        if (sum > 0 && Math.abs(sum - 1) > 1e-6) weights.setElement(v, row.map((w) => w / sum))
      }
    }
  }
  const scene = doc.getRoot().listScenes()[0]
  for (const node of doc.getRoot().listNodes()) {
    if (!node.getSkin() || !node.getMesh()) continue
    const parent = node.getParentNode()
    if (parent) {
      parent.removeChild(node)
      scene.addChild(node)
    }
    node.setTranslation([0, 0, 0]).setRotation([0, 0, 0, 1]).setScale([1, 1, 1])
  }
  return io.writeBinary(doc)
}
