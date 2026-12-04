/**
 * @file index.ts
 * @description The demo source: the bundled fleet snapshot, labelled `demo`.
 * It holds no network code and accepts no write.
 */
import { FLEET_SNAPSHOT } from '../../engine/core/ecosystem'
import type { CitySource } from '../citySource'
import type { Scenario } from '../scenario'
import { DEMO_FLEET_CLASSES } from './fleetClasses'
import { resolveScenarioRoles } from '../scenarioRoles'

/** A parsed scenario document (CITY-SOURCE-R011.1). */
export type ScenarioDocument = Scenario

export interface DemoSourceOptions {
  /** The parsed scenario the page loaded, or none. */
  scenario?: ScenarioDocument | null
}

/**
 * Create the demo source. The seed is kept for the generators that read it.
 * A role subject no demo connector serves refuses `SCENARIO_ROLE_ABSENT` here;
 * the worker plays the scenario from tick 0 (CITY-SOURCE-R011.2).
 */
export function createDemoSource(
  seed = 42,
  options: DemoSourceOptions = {},
): CitySource & { readonly seed: number; readonly scenario: ScenarioDocument | null } {
  const scenario = options.scenario ?? null
  // spec: CITY-SOURCE-R011.2 -- the simulation worker plays the scenario; the source only refuses one it cannot cast.
  if (scenario) resolveScenarioRoles(scenario, DEMO_FLEET_CLASSES)
  return {
    kind: 'demo',
    seed,
    // spec: CITY-PACKAGE-R004.3
    scenario,
    capabilities: { heartbeat: false, edits: false, dispatch: false },
    classes: () => Promise.resolve(DEMO_FLEET_CLASSES),
    fleet: () => Promise.resolve(FLEET_SNAPSHOT),
    layout: () => Promise.resolve(null),
    saveEdits: () => Promise.reject(new Error('the demo source accepts no write')),
    confirm: () => Promise.reject(new Error('the demo source accepts no write')),
    close: () => undefined,
  }
}
