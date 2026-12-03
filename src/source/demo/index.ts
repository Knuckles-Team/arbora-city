/**
 * @file index.ts
 * @description The demo source: the bundled fleet snapshot, labelled `demo`.
 * It holds no network code and accepts no write.
 */
import { FLEET_SNAPSHOT } from '../../engine/core/ecosystem'
import type { CitySource } from '../citySource'
import type { Scenario } from '../scenario'
import { DEMO_FLEET_CLASSES } from './fleetClasses'
import { createScenarioPlayer, type ScenarioPlayer } from './scenarioPlayer'

/** A parsed scenario document (CITY-SOURCE-R011.1). */
export type ScenarioDocument = Scenario

export interface DemoSourceOptions {
  /** The parsed scenario the page loaded, or none. */
  scenario?: ScenarioDocument | null
}

/**
 * Create the demo source. The seed is kept for the generators that read it.
 * With a scenario the player starts at tick 0; a role subject no demo connector
 * serves refuses `SCENARIO_ROLE_ABSENT` here (CITY-SOURCE-R011.2).
 */
export function createDemoSource(
  seed = 42,
  options: DemoSourceOptions = {},
): CitySource & { readonly seed: number; readonly scenario: ScenarioDocument | null; readonly player: ScenarioPlayer | null } {
  const scenario = options.scenario ?? null
  // spec: CITY-SOURCE-R011.2
  const player = scenario ? createScenarioPlayer(scenario, DEMO_FLEET_CLASSES) : null
  player?.start()
  return {
    kind: 'demo',
    seed,
    // spec: CITY-PACKAGE-R004.3
    scenario,
    player,
    capabilities: { heartbeat: false, edits: false, dispatch: false },
    classes: () => Promise.resolve(DEMO_FLEET_CLASSES),
    fleet: () => Promise.resolve(FLEET_SNAPSHOT),
    layout: () => Promise.resolve(null),
    saveEdits: () => Promise.reject(new Error('the demo source accepts no write')),
    confirm: () => Promise.reject(new Error('the demo source accepts no write')),
    close: () => undefined,
  }
}
