/**
 * @file index.ts
 * @description The demo source: the bundled fleet snapshot, labelled `demo`.
 * It holds no network code and accepts no write.
 */
import { FLEET_SNAPSHOT } from '../../engine/core/ecosystem'
import type { CitySource } from '../citySource'

/**
 * A scenario document as the embed loader hands it over (CITY-PACKAGE-R004.3).
 * The full schema and the player are CITY-SOURCE-R011.1 and R011.2.
 */
export interface ScenarioDocument {
  version: 1
  id: string
  title: string
  seed?: number
  duration_s: number
  steps: unknown[]
}

export interface DemoSourceOptions {
  /** The parsed scenario the page loaded, or none. */
  scenario?: ScenarioDocument | null
}

/** Create the demo source. The seed is kept for the generators that read it. */
export function createDemoSource(
  seed = 42,
  options: DemoSourceOptions = {},
): CitySource & { readonly seed: number; readonly scenario: ScenarioDocument | null } {
  return {
    kind: 'demo',
    seed,
    // spec: CITY-PACKAGE-R004.3
    scenario: options.scenario ?? null,
    capabilities: { heartbeat: false, edits: false, dispatch: false },
    fleet: () => Promise.resolve(FLEET_SNAPSHOT),
    layout: () => Promise.resolve(null),
    saveEdits: () => Promise.reject(new Error('the demo source accepts no write')),
    confirm: () => Promise.reject(new Error('the demo source accepts no write')),
    close: () => undefined,
  }
}
