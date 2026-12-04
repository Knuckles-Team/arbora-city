/**
 * @file load.ts
 * @description How the engine loads kit GLBs (CITY-KIT-R010): a `GLTFLoader` with the meshopt
 * decoder, since every built GLB lists `EXT_meshopt_compression` as required.
 */
// spec: CITY-KIT-R010
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

/** A `GLTFLoader` that decodes meshopt-compressed kit files. */
export function createKitLoader(): GLTFLoader {
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
}

/** Parse the bytes of one kit family GLB. */
export function loadFamily(bytes: ArrayBuffer, loader: GLTFLoader = createKitLoader()): Promise<GLTF> {
  return new Promise<GLTF>((resolve, reject) => {
    loader.parse(bytes, '', resolve, (e) => reject(e instanceof Error ? e : new Error('GLB parse failed')))
  })
}
