/**
 * @file messages.ts
 * @description The typed messages between the main thread and the simulation
 * worker (CITY-RUNTIME-R001.1). The main thread sends `SimCommand`; the worker
 * answers with `SimMessage`.
 */
import type { EngineRefusal } from '../arch/engines'
import type { SourceEvent } from '../core/effects'
import type { EngineNumbers } from '../core/types'
import type { ScheduleEvent } from '../core/citizenSchedule'
import type { NavTile, NavTileFailure, NavVec3 } from '../nav/types'
import type { ClockEvent } from './clock'
import type { ControlInput, SimInput } from './inputLog'

/** What the main thread sends the worker. */
export type SimCommand =
  | { type: 'init'; seed: number; mode: 'demo' | 'live'; startTimeS: number; speed: number; record?: boolean; phone?: boolean; kitBaseUrl?: string; wasmMemoryMiB?: number; crowdAgents?: number; navTileBuildMs?: number }
  | { type: 'input'; input: SimInput | ControlInput }
  | { type: 'events'; events: SourceEvent[] }
  | { type: 'clock'; event: ClockEvent }
  /** A built nav tile from the generation pool (CITY-TRAFFIC-R008). */
  | { type: 'tile'; result: NavTile | NavTileFailure }
  /** One citizen schedule event at simulation time `at` seconds (CITY-TRAFFIC-R008.5). */
  | { type: 'schedule'; citizenId: number; event: ScheduleEvent; at: number; target?: NavVec3 }
  | { type: 'returnBuffer'; buffer: ArrayBuffer }
  | { type: 'dispose' }

export type { EngineRefusal }

/** What the worker sends back. */
export type SimMessage =
  | { type: 'ready'; refusals: EngineRefusal[] }
  | { type: 'snapshot'; tick: number; buffer: ArrayBuffer; engine: EngineNumbers }
  | { type: 'digest'; tick: number; digest: string }
  | { type: 'error'; code: string; message: string }
