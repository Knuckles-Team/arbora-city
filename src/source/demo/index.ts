/**
 * @file index.ts
 * @description The demo source: seed-procedurally-generated fleet, labelled `demo`.
 * It holds no network code and accepts no write.
 */
import { generateFleetFromSeed } from '../../engine/core/ecosystem'
import type { CitySource } from '../citySource'

/** Create the demo source. The seed drives all procedural generation. */
export function createDemoSource(seed = 42): CitySource & { readonly seed: number } {
  const fleet = generateFleetFromSeed(seed)
  return {
    kind: 'demo',
    seed,
    capabilities: { heartbeat: false, edits: false, dispatch: false },
    fleet: () => Promise.resolve(fleet),
    layout: () => Promise.resolve(null),
    saveEdits: () => Promise.reject(new Error('the demo source accepts no write')),
    confirm: () => Promise.reject(new Error('the demo source accepts no write')),
    close: () => undefined,
  }
}
