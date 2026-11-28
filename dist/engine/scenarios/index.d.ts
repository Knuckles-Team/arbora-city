/**
 * Test scenario factory for Arbora City.
 *
 * Each exported function returns a fully configured { world, options } pair
 * that can be used by tests to initialise the city engine in a known state.
 *
 * The scenarios mutate the shared `world` via `initSim()` and then apply
 * targeted adjustments (time of day, character states, building online flags,
 * etc.) so every test starts from a predictable baseline.
 */
import type { CityWorld } from '../engine/types.js';
import type { MountOptions } from '../engine/index.js';
export interface ScenarioState {
    /** The city world state as configured by the scenario */
    world: CityWorld;
    /** Mount options to pass to mountCity() */
    options: MountOptions;
}
/**
 * A scenario setup function.
 * Called by tests; each call receives a clean world (via initSim).
 */
export type ScenarioFn = (w: CityWorld) => void;
/**
 * Full city: all connectors present, all agents active, high quality.
 * Simulates a fully-populated city at 10:30 AM on day 1.
 */
export declare function createFullCity(): ScenarioState;
/**
 * Core landmarks only: no connectors built, minimal scenario.
 */
export declare function createCoreOnly(): ScenarioState;
/**
 * Minimal city: just Arbora landmark and 2 characters.
 */
export declare function createMinCity(): ScenarioState;
/**
 * Night city: midnight, all agents sleeping, dimmed state.
 * Clock set to 00:00 (midnight) on day 2.
 */
export declare function createNightCity(): ScenarioState;
/**
 * Busy city: maximum activity, all agents working, all buildings online.
 * Simulates peak afternoon hours (2:30 PM).
 */
export declare function createBusyCity(): ScenarioState;
/**
 * Night shift: exactly 3 operators working at night.
 * Clock at 2:00 AM — Pivot is awake, plus two AI agents on night duty.
 */
export declare function createNightShift(): ScenarioState;
/**
 * Half capacity: 50% of connectors built, half the agents present.
 * Represents a city mid-growth.
 */
export declare function createHalfCapacity(): ScenarioState;
/**
 * Economic crisis: all buildings offline, no tasks, low economy.
 * Represents a total system failure scenario.
 */
export declare function createEconomicCrisis(): ScenarioState;
export declare const SCENARIOS: Record<string, ScenarioFn>;
/**
 * Get the count of scenarios available.
 */
export declare function scenarioCount(): number;
/**
 * Get the names of all scenarios.
 */
export declare function scenarioNames(): string[];
//# sourceMappingURL=index.d.ts.map