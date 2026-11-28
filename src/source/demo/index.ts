/**
 * @file index.ts
 * @description The demo source: the bundled fleet snapshot, labelled `demo`.
 * It holds no network code and accepts no write.
 */
import { FLEET_SNAPSHOT } from '../../engine/core/ecosystem'
import type { CitySource } from '../citySource'

/** Create the demo source. The seed is kept for the generators that read it. */
export function createDemoSource(seed = 42): CitySource & { readonly seed: number } {
  return {
    kind: 'demo',
    seed,
    capabilities: { heartbeat: false, edits: false, dispatch: false },
    fleet: () => Promise.resolve(FLEET_SNAPSHOT),
    layout: () => Promise.resolve(null),
    saveEdits: () => Promise.reject(new Error('the demo source accepts no write')),
    confirm: () => Promise.reject(new Error('the demo source accepts no write')),
    close: () => undefined,
  }
}
