/**
 * @file scenarioPlayer.ts
 * @description The scenario player (CITY-SOURCE-R011.2): an explicit state
 * machine on the simulation clock. It reads the simulation tick only, never the
 * wall clock. A step with `at_s` fires at tick `round(at_s * 20)`. Each fired
 * step leaves as one `SourceEvent` with `provenance: 'demo'`; the runtime logs
 * the batch in the `InputLog`, so a replay reproduces it without the player.
 */
// spec: CITY-SOURCE-R011.2
import type { SourceEvent } from '../../engine/core/effects'
import { loadCatalog, type Catalog } from '../../engine/mapping/catalog'
import { roleFor, type ConnectorClassEntry } from '../../engine/mapping/roles'
import { ScenarioError } from '../errors'
import { SCENARIO_TICKS_PER_S, type Scenario, type ScenarioStep } from '../scenario'

export const SCENARIO_PLAYER_STATES = ['Empty', 'Loaded', 'Playing', 'Paused', 'Finished'] as const
export type ScenarioPlayerState = (typeof SCENARIO_PLAYER_STATES)[number]
export const SCENARIO_PLAYER_EVENTS = ['Load', 'Start', 'Pause', 'Resume', 'Elapsed', 'Reset'] as const
export type ScenarioPlayerEvent = (typeof SCENARIO_PLAYER_EVENTS)[number]

/** A state and event pair the table does not hold. */
export class IllegalScenarioTransition extends Error {
  readonly state: ScenarioPlayerState
  readonly event: ScenarioPlayerEvent

  constructor(state: ScenarioPlayerState, event: ScenarioPlayerEvent) {
    super(`IllegalScenarioTransition: ${event} in ${state}`)
    this.name = 'IllegalScenarioTransition'
    this.state = state
    this.event = event
  }
}

const EDGES: Readonly<Partial<Record<ScenarioPlayerState, Partial<Record<ScenarioPlayerEvent, ScenarioPlayerState>>>>> = {
  Empty: { Load: 'Loaded' },
  Loaded: { Start: 'Playing', Reset: 'Loaded' },
  Playing: { Pause: 'Paused', Elapsed: 'Finished', Reset: 'Loaded' },
  Paused: { Resume: 'Playing', Reset: 'Loaded' },
  Finished: { Reset: 'Loaded' },
}

/** The one function that applies the transition table. */
export function transition(state: ScenarioPlayerState, event: ScenarioPlayerEvent): ScenarioPlayerState {
  const next = EDGES[state]?.[event]
  if (!next) throw new IllegalScenarioTransition(state, event)
  return next
}

/** The machine: its states, events and the one transition function. */
export const ScenarioPlayerMachine = { states: SCENARIO_PLAYER_STATES, events: SCENARIO_PLAYER_EVENTS, transition } as const

/** The tick a step fires at. */
export const stepTick = (atS: number): number => Math.round(atS * SCENARIO_TICKS_PER_S)

/** The `events.list` kind or the stream name, and the state field the step carries. */
function kindAndState(step: ScenarioStep): { kind: string; state: string | null; attrs: Record<string, unknown> } {
  switch (step.stream) {
    case 'events.list':
      return { kind: step.entry.kind, state: step.entry.state ?? null, attrs: { ...step.entry.attrs, ...(step.entry.refusal ? { refusal: step.entry.refusal } : {}) } }
    case 'fleet.city.activity': {
      const { subject: _s, outcome, ...attrs } = step.entry
      return { kind: step.stream, state: outcome, attrs }
    }
    case 'runs.events': {
      const { subject: _s, phase, ...attrs } = step.entry
      return { kind: step.stream, state: phase, attrs }
    }
    case 'fleet.status': {
      const { subject: _s, breaker, ...attrs } = step.entry
      return { kind: step.stream, state: breaker, attrs }
    }
    case 'inventory.machines.list': {
      const { lifecycle, ...attrs } = step.entry
      return { kind: step.stream, state: lifecycle, attrs }
    }
    case 'ingest.jobs.list': {
      const { subject: _s, state, ...attrs } = step.entry
      return { kind: step.stream, state, attrs }
    }
    case 'work.items.list':
    case 'evolution.proposals.list': {
      const { state, ...attrs } = step.entry
      return { kind: step.stream, state, attrs }
    }
    case 'fleet.city.presence': {
      const { activity_state, ...attrs } = step.entry
      return { kind: step.stream, state: activity_state, attrs }
    }
    case 'a2a.peer.list':
      return { kind: step.stream, state: null, attrs: { ...step.entry } }
  }
}

const subjectRole = (step: ScenarioStep): string | null => ('subject' in step.entry && step.entry.subject ? step.entry.subject.role : null)

export interface ScenarioPlayer {
  readonly scenario: Scenario
  state(): ScenarioPlayerState
  /** Resolve every role subject and start at tick 0; an absent role refuses `SCENARIO_ROLE_ABSENT`. */
  start(): void
  pause(): void
  resume(): void
  /** Back to `Loaded` at tick 0. */
  reset(): void
  /** The steps due by `tick` (ticks since the run started), as source events. */
  advance(tick: number): SourceEvent[]
  /** The server each role subject resolved to. */
  servers(): ReadonlyMap<string, string>
}

/**
 * Build the player for `scenario` over the fleet's `fleet.city.classes`
 * entries. It starts `Loaded`; a role subject resolves to the connector with
 * the lexically lowest server id whose derived role matches.
 */
export function createScenarioPlayer(
  scenario: Scenario,
  classes: readonly ConnectorClassEntry[],
  catalog: Catalog = loadCatalog(),
): ScenarioPlayer {
  let state: ScenarioPlayerState = transition('Empty', 'Load')
  let next = 0
  let seq = 0
  const servers = new Map<string, string>()
  const endTick = stepTick(scenario.duration_s)

  const resolve = (): void => {
    servers.clear()
    const byRole = new Map<string, string>()
    for (const entry of [...classes].sort((a, b) => (a.server < b.server ? -1 : a.server > b.server ? 1 : 0))) {
      const result = roleFor(entry, catalog)
      if (result.role && !byRole.has(result.role.key)) byRole.set(result.role.key, entry.server)
    }
    scenario.steps.forEach((step, i) => {
      const role = subjectRole(step)
      if (role === null) return
      const server = byRole.get(role)
      if (!server) throw new ScenarioError('SCENARIO_ROLE_ABSENT', `$.steps[${i}].entry.subject.role`, `no connector of the fleet serves the role ${role}`)
      servers.set(role, server)
    })
  }

  return {
    scenario,
    state: () => state,
    start() {
      const target = transition(state, 'Start')
      resolve()
      state = target
    },
    pause() {
      state = transition(state, 'Pause')
    },
    resume() {
      state = transition(state, 'Resume')
    },
    reset() {
      state = transition(state, 'Reset')
      next = 0
      seq = 0
    },
    advance(tick) {
      const fired: SourceEvent[] = []
      if (state !== 'Playing') return fired
      while (next < scenario.steps.length && stepTick(scenario.steps[next].at_s) <= tick) {
        const step = scenario.steps[next++]
        const role = subjectRole(step)
        const { kind, state: entryState, attrs } = kindAndState(step)
        fired.push({
          seq: ++seq,
          at: stepTick(step.at_s) * 50,
          tick,
          stream: step.stream,
          kind,
          state: entryState,
          subject: role === null ? null : { role, server: servers.get(role) ?? '' },
          attrs,
          provenance: 'demo',
        })
      }
      if (next >= scenario.steps.length && tick >= endTick) state = transition(state, 'Elapsed')
      return fired
    },
    servers: () => servers,
  }
}
