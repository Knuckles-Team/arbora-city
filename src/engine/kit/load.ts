/**
 * @file load.ts
 * @description How the engine loads kit GLBs (CITY-KIT-R010, R023.3): a `GLTFLoader` with the meshopt
 * decoder, and, once a renderer is known, the KTX2 loader for the baked material maps.
 */
// spec: CITY-KIT-R010
// spec: CITY-KIT-R023.3
import type { CompressedTexture, Material } from 'three'
import type { WebGPURenderer } from 'three/webgpu'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js'

/** Where the Basis transcoder files are served from (the host copies `three/examples/jsm/libs/basis/`). */
export const BASIS_TRANSCODER_PATH = 'three/examples/jsm/libs/basis/'

export interface KitLoaderOptions {
  /** The renderer that will draw; present means KTX2 textures can be transcoded for its GPU. */
  renderer?: WebGPURenderer
  transcoderPath?: string
}

/** A `GLTFLoader` that decodes meshopt-compressed kit files and, with a renderer, KTX2 maps. */
export function createKitLoader(options: KitLoaderOptions = {}): GLTFLoader {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  if (options.renderer) {
    loader.setKTX2Loader(new KTX2Loader().setTranscoderPath(options.transcoderPath ?? BASIS_TRANSCODER_PATH).detectSupport(options.renderer))
  }
  return loader
}

/** Parse the bytes of one kit family GLB. */
export function loadFamily(bytes: ArrayBuffer, loader: GLTFLoader = createKitLoader()): Promise<GLTF> {
  return new Promise<GLTF>((resolve, reject) => {
    loader.parse(bytes, '', resolve, (e) => reject(e instanceof Error ? e : new Error('GLB parse failed')))
  })
}

/** On the `phone` profile, drop the top mip level of every compressed map of a loaded family. */
export function skipTopMip(gltf: GLTF): void {
  const seen = new Set<CompressedTexture>()
  gltf.scene.traverse((o) => {
    const mats = (o as { material?: Material | Material[] }).material
    for (const m of Array.isArray(mats) ? mats : mats ? [mats] : []) {
      for (const value of Object.values(m)) {
        const t = value as Partial<CompressedTexture> | null
        if (t?.isCompressedTexture && !seen.has(t as CompressedTexture) && t.mipmaps && t.mipmaps.length > 1) {
          seen.add(t as CompressedTexture)
          t.mipmaps.shift()
          const top = t.mipmaps[0]
          t.image = { width: top.width, height: top.height, depth: 1 } as never
          t.needsUpdate = true
        }
      }
    }
  })
}
