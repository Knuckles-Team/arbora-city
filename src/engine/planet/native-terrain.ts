// spec: CITY-PLANET-R015.4
import type { NativeElevation } from './starter-world.js'

/**
 * The recipe version of `planet-engine/graphs/graphs.json` that this build expects. A module that
 * reports another version was built from other graphs, so its heights would not match the saves
 * and the server; `tests/engine/planet/nativeTerrain.test.ts` keeps this equal to the registry.
 */
export const TERRAIN_RECIPE_VERSION = 2

export async function loadNativeElevation(bytes: ArrayBuffer): Promise<NativeElevation> {
  const { instance } = await WebAssembly.instantiate(bytes)
  const { terrain_version: version, elevation_m: elevation } = instance.exports
  if (typeof version !== 'function' || version() !== TERRAIN_RECIPE_VERSION || typeof elevation !== 'function') {
    throw new Error('The planet module has an incompatible terrain recipe.')
  }
  return (seed, x, y, z) => elevation(seed, x, y, z) as number
}
