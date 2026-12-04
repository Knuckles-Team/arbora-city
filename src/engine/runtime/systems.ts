/**
 * @file systems.ts
 * @description The fixed game-system registry (CITY-ARCH-R014): one ordered
 * array of every game system the sim worker steps, and one router that maps
 * a command family to the one system registering it. `step` (CITY-RUNTIME-R001.1)
 * calls `runSystems` every tick; the worker calls `initSystems` once at boot.
 * No other code advances the simulation — every tick goes through the systems.
 *
 * Every system in the registry carries the explicit lifecycle machine of
 * `lifecycle.ts` (Created -> Initialized -> Running -> Disposed): no system
 * carries an implicit state machine. The order is fixed by the spec: `input`,
 * `player`, `vehicles`, `npc`, `combat`, `physics`, `economy`, `craft`,
 * `progression`, `world`, `presentation-events`. A domain is wired when its
 * system is in SYSTEMS; after this row every system in SYSTEMS has a
 * `system.ts` in its domain. Domains with no per-tick code yet step honestly
 * nothing — the city advance itself lives in the world system, which wraps
 * the existing `tickSim` of `src/engine/core/sim.ts`. Command-family
 * registrations land with the rows that give each domain a real command
 * handler; the router is built and validated at module load either way, so
 * a double registration of one family fails with `SYSTEM_FAMILY_CONFLICT`
 * before anything else runs.
 */
// spec: CITY-ARCH-R014
import type { SimState, StepInput } from './step'
import type { CommandFamily } from '../control/playerCommands'
import type { LifecycleView } from './lifecycle'
import { inputSystem } from '../../game/input/system'
import { playerSystem } from '../../game/player/system'
import { vehiclesSystem } from '../../game/vehicles/system'
import { npcSystem } from '../../game/npc/system'
import { combatSystem } from '../../game/combat/system'
import { physicsSystem } from '../../game/physics/system'
import { economySystem } from '../../game/economy/system'
import { craftSystem } from '../../game/craft/system'
import { progressionSystem } from '../../game/progression/system'
import { worldSystem } from '../../game/world/system'
import { presentationEventsSystem } from '../../game/presentation-events/system'

/** One handler of a command family: apply one command against the world. */
export type CommandHandler = (
  state: SimState,
  requestId: string,
  verb: string,
  args: Record<string, unknown>,
) => void

/**
 * One game system of the registry.
 *
 * The `lifecycle` field deviates deliberately from the literal interface in
 * the spec text (`{ id, init, step, commands? }`): the registry carries an
 * explicit lifecycle machine (Created -> Initialized -> Running -> Disposed)
 * so no system carries an implicit state machine. Every system exposes its
 * live machine through the `lifecycle` view.
 */
export interface GameSystem {
  /** The canonical domain id, e.g. `world`. */
  id: string
  /** One-shot boot hook, called once per worker start. */
  init(state: SimState): void
  /** One fixed tick. Implementations advance only their own domain. */
  step(state: SimState, inputs: readonly StepInput[], tickMs: number): void
  /** The command families this system owns; no family is owned twice. */
  commands?: Partial<Record<CommandFamily, CommandHandler>>
  /** The explicit lifecycle machine of this system (CITY-ARCH-R014). */
  readonly lifecycle: LifecycleView
}

/** A lifecycle-carrying system: the spec's GameSystem, plus its machine view. */
export interface LifecycleGameSystem extends GameSystem {
  readonly lifecycle: LifecycleView
}

/** The error two systems registering one family raise at module load. */
export class SystemFamilyConflict extends Error {
  readonly code = 'SYSTEM_FAMILY_CONFLICT'
  readonly family: string
  readonly systems: [string, string]

  constructor(family: string, first: string, second: string) {
    super(`command family '${family}' is registered by both '${first}' and '${second}'`)
    this.name = 'SystemFamilyConflict'
    this.family = family
    this.systems = [first, second]
  }
}

/** The family -> system router of one registry. */
export interface CommandRouter {
  /** The system that registered the family, or null when none did. */
  resolve(family: string): GameSystem | null
  /** True when a system registered the family. */
  has(family: string): boolean
  /** The frozen set of families the registry registers. */
  readonly families: readonly string[]
}

/**
 * Build the command router over `systems`. Throws `SystemFamilyConflict`
 * (code `SYSTEM_FAMILY_CONFLICT`) as soon as two systems register one family,
 * so an invalid registry never reaches the worker.
 */
export function createCommandRouter(systems: readonly GameSystem[]): CommandRouter {
  const byFamily = new Map<string, GameSystem>()
  for (const system of systems) {
    for (const family of Object.keys(system.commands ?? {})) {
      const prior = byFamily.get(family)
      if (prior && prior.id !== system.id) {
        throw new SystemFamilyConflict(family, prior.id, system.id)
      }
      if (!prior) byFamily.set(family, system)
    }
  }
  const families = Object.freeze([...byFamily.keys()])
  return Object.freeze({
    resolve: (family: string) => byFamily.get(family) ?? null,
    has: (family: string) => byFamily.has(family),
    families,
  })
}

/** The resolved registry of every game system in spec order. */
export const SYSTEMS: readonly GameSystem[] = Object.freeze([
  inputSystem,
  playerSystem,
  vehiclesSystem,
  npcSystem,
  combatSystem,
  physicsSystem,
  economySystem,
  craftSystem,
  progressionSystem,
  worldSystem,
  presentationEventsSystem,
])

/** The module-load router; a double registration fails at import time. */
export const COMMAND_ROUTER = createCommandRouter(SYSTEMS)

/** Run `init` once per system — call at worker start, never per tick. */
export function initSystems(systems: readonly GameSystem[], state: SimState): void {
  for (const system of systems) system.init(state)
}

/**
 * Run `step` on each system in registry order for one tick.
 *
 * A system still in its Created state is initialized first
 * (init-once-per-worker semantics, CITY-ARCH-R014), so a direct `step` caller
 * (the session server, the digest path) works without a separate boot hook.
 * The real worker also calls `initSystems` at start, which is a no-op by then.
 */
export function runSystems(
  systems: readonly GameSystem[],
  state: SimState,
  inputs: readonly StepInput[],
  tickMs: number,
): void {
  for (const system of systems) {
    if (system.lifecycle.state() === 'Created') system.init(state)
    system.step(state, inputs, tickMs)
  }
}
