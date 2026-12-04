/**
 * @file factory.ts
 * @description Starts Jolt from bytes the loader has checked (CITY-ARCH-R020.2).
 * Importing this module registers the starter with `src/engine/arch/wasm.ts`.
 * The module is the pinned SIMD build of our own package (`packages/jolt-wasm`, `scripts/build-jolt-wasm.sh`); the published
 * package ships none. Its loader takes no `wasmBinary` option, so the checked bytes go in through the
 * factory's `instantiateWasm` hook and the glue never fetches.
 */
import createJolt from 'jolt-physics/wasm'
import type { UpstreamVariant } from '../../arch/upstream'
import { instantiateChecked, registerUpstreamStarter } from '../../arch/wasm'

/** The started Jolt namespace. Only files in this folder read it. */
export type JoltModule = Awaited<ReturnType<typeof createJolt>>

// spec: CITY-ARCH-R020.2
registerUpstreamStarter('jolt', {
  async start(bytes, hooks, variant: UpstreamVariant) {
    // The threaded glue loads only when the loader chose it, so the single-thread path never fetches it.
    const create = variant === 'threaded' ? ((await import('jolt-physics/wasm-multithread')).default as typeof createJolt) : createJolt
    const jolt = await create({ instantiateWasm: instantiateChecked(bytes, hooks.onMemory) } as object)
    // Construct and free one interface with the settings of CITY-AVATAR-R009.1, so a broken start refuses here.
    const settings = new jolt.JoltSettings()
    settings.mMaxBodies = 16
    const pairs = new jolt.ObjectLayerPairFilterTable(2)
    pairs.EnableCollision(0, 1)
    const broad = new jolt.BroadPhaseLayerInterfaceTable(2, 2)
    broad.MapObjectToBroadPhaseLayer(0, new jolt.BroadPhaseLayer(0))
    broad.MapObjectToBroadPhaseLayer(1, new jolt.BroadPhaseLayer(1))
    settings.mObjectLayerPairFilter = pairs
    settings.mBroadPhaseLayerInterface = broad
    settings.mObjectVsBroadPhaseLayerFilter = new jolt.ObjectVsBroadPhaseLayerFilterTable(broad, 2, pairs, 2)
    const probe = new jolt.JoltInterface(settings)
    jolt.destroy(probe)
    jolt.destroy(settings)
    return jolt
  },
})
