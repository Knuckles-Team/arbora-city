/**
 * @file messages.ts
 * @description The typed messages between the main thread and the simulation
 * worker (CITY-RUNTIME-R001.1). The main thread sends `SimCommand`; the worker
 * answers with `SimMessage`.
 */
import type { EngineRefusal } from '../arch/engines'
import type { SourceEvent } from '../core/effects'
import type { FleetServer } from '../core/ecosystem'
import type { LayoutOverride } from '../core/layoutEdit'
import type { RecordedAction } from '../core/sim'
import type { EngineNumbers } from '../core/types'
import type { ConnectorClassEntry } from '../mapping/roles'
import type { Scenario } from '../../source/scenario'
import type { ScheduleEvent } from '../core/citizenSchedule'
import type { NavTile, NavTileFailure, NavVec3 } from '../nav/types'
import type { ClockEvent } from './clock'
import type { ControlInput, InputLogEntry, InputLogHeader, SimInput } from './inputLog'
import type { WorldDelta } from './worldSync'

/** What the main thread sends the worker. */
export type SimCommand =
  | {
      type: 'init'
      seed: number
      mode: 'demo' | 'live'
      startTimeS: number
      speed: number
      record?: boolean
      phone?: boolean
      kitBaseUrl?: string
      wasmMemoryMiB?: number
      crowdAgents?: number
      navTileBuildMs?: number
      /** The fleet the city boots from; the bundled demo fleet when absent (CITY-RUNTIME-R002.2). */
      fleet?: FleetServer[]
      /** The stored layout document applied at boot. */
      layout?: LayoutOverride | null
      /** The scenario the worker plays on the simulation tick (CITY-SOURCE-R011.2), with the classes its roles resolve over. */
      scenario?: Scenario | null
      classes?: readonly ConnectorClassEntry[]
      /** What the session fixed at its start, for the input log header (CITY-PERF-R014.3). */
      header?: InputLogHeader
      /** The snapshot transport the host forces; `auto` (the default) selects by page isolation (CITY-RUNTIME-R001.3). */
      snapshotTransport?: 'auto' | 'transfer'
      /** The restored demo state to boot from (CITY-RUNTIME-R003.2); absent boots a fresh state. */
      state?: string
    }
  | { type: 'input'; input: SimInput | ControlInput }
  | { type: 'events'; events: SourceEvent[] }
  | { type: 'clock'; event: ClockEvent }
  /** The speed of the city: 0 pauses it; any value of the speed buttons runs it (CITY-RUNTIME-R002.3). */
  | { type: 'speed'; value: number }
  /** Run one worker tick now, paused or not (the sandbox `stepPaused`). */
  | { type: 'step' }
  /** Replace the world with the replayed window of the recorded actions (R029). */
  | { type: 'scrub'; actions: RecordedAction[]; durationGameS: number }
  /** Ask for the input log of the run, for the bug report. */
  | { type: 'exportLog' }
  /** Replay a recorded run inside the worker and post the digest at each of `ticks`. */
  | { type: 'replay'; seed: number; layout: LayoutOverride | null; log: InputLogEntry[]; boot: { timeOfDayS: number; speed: number }; ticks: number[] }
  /** A built nav tile from the generation pool (CITY-TRAFFIC-R008). */
  | { type: 'tile'; result: NavTile | NavTileFailure }
  /** One citizen schedule event at simulation time `at` seconds (CITY-TRAFFIC-R008.5). */
  | { type: 'schedule'; citizenId: number; event: ScheduleEvent; at: number; target?: NavVec3 }
  | { type: 'returnBuffer'; buffer: ArrayBuffer }
  // spec: CITY-RUNTIME-R003.2 — the runtime asks the worker for the serialized state to save.
  | { type: 'saveRequest' }
  | { type: 'dispose' }

export type { EngineRefusal }

/** What the worker sends back. */
export type SimMessage =
  | { type: 'ready'; refusals: EngineRefusal[] }
  /** `slot` is present only in the shared transport, where the buffer holds the control pair and 3 slots (CITY-RUNTIME-R001.3). */
  | { type: 'snapshot'; tick: number; buffer: ArrayBuffer | SharedArrayBuffer; slot?: number; engine: EngineNumbers }
  /** The city world after one tick: a delta keyed by entity id (CITY-RUNTIME-R001.1). */
  | WorldDelta
  | { type: 'digest'; tick: number; digest: string }
  // spec: CITY-RUNTIME-R003.2 — the serialized state of the save request.
  | { type: 'state'; json: string; tick: number; digest: string }
  | { type: 'log'; entries: readonly InputLogEntry[]; header: InputLogHeader | undefined; dropped: number }
  | { type: 'replayDigest'; tick: number; digest: string | null }
  | { type: 'replayDone' }
  | { type: 'error'; code: string; message: string }
