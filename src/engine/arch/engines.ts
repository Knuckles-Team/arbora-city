/**
 * @file engines.ts
 * @description Starts both upstream engines the way every host does
 * (CITY-ARCH-R020.6): the simulation worker, the generation pool and the
 * session server call `startEngines`, which loads `jolt` and `recast` in
 * parallel through `loadUpstream` and reports each refusal of CITY-ARCH-R020.5.
 */
import { bindJolt } from '../physics/jolt/world'
import type { UpstreamId } from './upstream'
import { KernelUnavailableError, loadUpstream, upstreamRefusals, type KernelRefusalReason, type UpstreamInstance } from './wasm'

/** The refusal of one upstream engine at start. */
export interface EngineRefusal {
  id: UpstreamId
  reason: KernelRefusalReason
}

const refusalOf = (error: unknown, id: UpstreamId): EngineRefusal => {
  const known = upstreamRefusals().get(id)
  if (known) return { id, reason: known.detail.reason }
  if (error instanceof KernelUnavailableError) return { id, reason: error.detail.reason }
  return { id, reason: 'instantiate' }
}

let loadedMemoryMiB = 0
/** The memory of the largest engine the last `startEngines` loaded, in MiB: the figure `wasmMemoryMiB` of CITY-PERF-R014.1 limits per engine (CITY-PERF-R014.4). */
export const loadedEnginesMemoryMiB = (): number => loadedMemoryMiB

// part of the open row CITY-ARCH-R020.6
/** Load `jolt` and `recast` in parallel; bind `jolt` for the physics adapter; return the refusals, empty when both started. */
export const startEngines = async (): Promise<EngineRefusal[]> => {
  const ids: UpstreamId[] = ['jolt', 'recast']
  const settled = await Promise.allSettled(ids.map((id) => loadUpstream(id)))
  const refusals: EngineRefusal[] = []
  loadedMemoryMiB = 0
  settled.forEach((result, i) => {
    const id = ids[i] as UpstreamId
    if (result.status === 'rejected') refusals.push(refusalOf(result.reason, id))
    else {
      loadedMemoryMiB = Math.max(loadedMemoryMiB, (result.value as UpstreamInstance).memoryBytes / (1024 * 1024))
      if (id === 'jolt') bindJolt(result.value as UpstreamInstance)
    }
  })
  return refusals
}
