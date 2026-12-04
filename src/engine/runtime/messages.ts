/**
 * @file messages.ts
 * @description The typed messages between the main thread and the simulation
 * worker (CITY-RUNTIME-R001.1). The main thread sends `SimCommand`; the worker
 * answers with `SimMessage`.
 */
import type { EngineRefusal } from '../arch/engines'
import type { SourceEvent } from '../core/effects'
import type { ClockEvent } from './clock'
import type { ControlInput, SimInput } from './inputLog'

/** What the main thread sends the worker. */
export type SimCommand =
  | { type: 'init'; seed: number; mode: 'demo' | 'live'; startTimeS: number; speed: number; record?: boolean; phone?: boolean; kitBaseUrl?: string; wasmMemoryMiB?: number }
  | { type: 'input'; input: SimInput | ControlInput }
  | { type: 'events'; events: SourceEvent[] }
  | { type: 'clock'; event: ClockEvent }
  | { type: 'returnBuffer'; buffer: ArrayBuffer }
  | { type: 'dispose' }

export type { EngineRefusal }

/** What the worker sends back. */
export type SimMessage =
  | { type: 'ready'; refusals: EngineRefusal[] }
  | { type: 'snapshot'; tick: number; buffer: ArrayBuffer }
  | { type: 'digest'; tick: number; digest: string }
  | { type: 'error'; code: string; message: string }
