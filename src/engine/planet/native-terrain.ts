import type { NativeElevation } from './starter-world.js'

export async function loadNativeElevation(bytes: ArrayBuffer): Promise<NativeElevation> {
  const { instance } = await WebAssembly.instantiate(bytes)
  const { terrain_version: version, elevation_m: elevation } = instance.exports
  if (typeof version !== 'function' || version() !== 1 || typeof elevation !== 'function') {
    throw new Error('The planet module has an incompatible terrain recipe.')
  }
  return (seed, x, y, z) => elevation(seed, x, y, z) as number
}
