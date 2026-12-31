// spec: CITY-RUNTIME-R003.1
/**
 * @file save.ts
 * @description One versioned save schema. `saveCity` stores the seed, the
 * tick, the clock, the avatar, the camera and the mission and, when the mode
 * is `demo`, the JSON of `serializeSimState(state)` with its digest; a larger
 * state refuses `SAVE_TOO_LARGE`. `loadSave` parses with the schema: a parse
 * failure refuses `SAVE_INVALID`, version 2 or higher refuses
 * `SAVE_VERSION_UNSUPPORTED`, and a live save with a `demo` block refuses
 * `SAVE_INVALID`. The `demo` block is non-null only when the mode is `demo`.
 * Caller chain: `saveCity` and `loadCity`.
 */
import { z } from 'zod'
import { simStateDigest } from './digest'
import type { SimState } from './step'
import { deserializeSimState, serializeSimState } from './simStateJson'

/** The largest `demo.state` a save holds: 2000000 characters. */
export const SAVE_MAX_STATE_CHARS = 2000000

/** The refusals of the save, each by name. */
export type SaveRefusalCode = 'SAVE_INVALID' | 'SAVE_VERSION_UNSUPPORTED' | 'SAVE_TOO_LARGE' | 'SAVE_STORAGE_FULL' | 'SAVE_DIGEST_MISMATCH' | 'SAVE_VERSION_NEWER' | 'SAVE_MIGRATION_FAILED' | 'SAVE_DECRYPT_FAILED'

/** A refused save. */
export class SaveRefusal extends Error {
  readonly code: SaveRefusalCode
  constructor(code: SaveRefusalCode, message: string) {
    super(`${code}: ${message}`)
    this.name = 'SaveRefusal'
    this.code = code
  }
}

/** One stored pose triple. */
type Triple = [number, number, number]

/** The avatar the save stores. */
export interface SaveAvatar {
  mode: string
  position: Triple
  heading: number
  vehicleKind: string | null
  interiorId: string | null
}

/** The camera the save stores. */
export interface SaveCamera {
  mode: string
  position: Triple
  target: Triple
}

/** The mission the save stores: a run or a work item. */
export interface SaveMission {
  kind: 'run' | 'workItem'
  ref: string
}

/** The schema of one save. */
export const CitySaveSchema = z.object({
  version: z.literal(1),
  mode: z.enum(['demo', 'live']),
  seed: z.number(),
  tick: z.number(),
  clock: z.object({
    state: z.enum(['Running', 'Paused']),
    speed: z.union([z.literal(1), z.literal(2), z.literal(4)]),
    timeOfDayMin: z.number().int().min(0).max(1439),
  }),
  avatar: z.object({
    mode: z.string(),
    position: z.tuple([z.number(), z.number(), z.number()]),
    heading: z.number(),
    vehicleKind: z.string().nullable(),
    interiorId: z.string().nullable(),
  }),
  camera: z.object({
    mode: z.string(),
    position: z.tuple([z.number(), z.number(), z.number()]),
    target: z.tuple([z.number(), z.number(), z.number()]),
  }),
  mission: z.union([z.object({ kind: z.enum(['run', 'workItem']), ref: z.string() }), z.null()]),
  demo: z.union([z.object({ state: z.string(), digest: z.string() }), z.null()]),
})

/** One versioned save. */
export type CitySave = z.infer<typeof CitySaveSchema>

/** What `saveCity` needs beside the simulation state. */
export interface SaveContext {
  mode: 'demo' | 'live'
  seed: number
  clockState: 'Running' | 'Paused'
  avatar: SaveAvatar
  camera: SaveCamera
  mission: SaveMission | null
}

/** The speeds a save holds. */
const isSaveSpeed = (v: number): v is 1 | 2 | 4 => v === 1 || v === 2 || v === 4

/** The time of day of `clockS` in whole minutes, 0 to 1439. */
const timeOfDayMin = (clockS: number): number => Math.floor(clockS / 60) % 1440

/**
 * Store one simulation state as a versioned save (CITY-RUNTIME-R003.1). The
 * demo state is the JSON of `serializeSimState(state)`; a larger state refuses
 * `SAVE_TOO_LARGE` before anything is stored.
 */
export function saveCity(state: SimState, ctx: SaveContext): CitySave {
  if (!isSaveSpeed(state.speed)) {
    throw new SaveRefusal('SAVE_INVALID', `the speed ${state.speed} is not a save speed`)
  }
  const demoState = serializeSimState(state)
  if (demoState.length > SAVE_MAX_STATE_CHARS) {
    throw new SaveRefusal('SAVE_TOO_LARGE', `the state is ${demoState.length} characters, over the ${SAVE_MAX_STATE_CHARS} cap`)
  }
  return {
    version: 1,
    mode: ctx.mode,
    seed: ctx.seed,
    tick: state.tick,
    clock: { state: ctx.clockState, speed: state.speed, timeOfDayMin: timeOfDayMin(state.clockS) },
    avatar: ctx.avatar,
    camera: ctx.camera,
    mission: ctx.mission,
    demo: ctx.mode === 'demo' ? { state: demoState, digest: simStateDigest(state) } : null,
  }
}

/**
 * Parse one save JSON with the schema (CITY-RUNTIME-R003.1): a parse failure
 * refuses `SAVE_INVALID`, version 2 or higher refuses
 * `SAVE_VERSION_UNSUPPORTED`, an over-long demo state refuses
 * `SAVE_TOO_LARGE`, and a live save with a `demo` block refuses
 * `SAVE_INVALID`.
 */
export function loadSave(json: string): CitySave {
  let data: unknown
  try {
    data = JSON.parse(json)
  } catch {
    throw new SaveRefusal('SAVE_INVALID', 'the save is not JSON')
  }
  if (data !== null && typeof data === 'object' && 'version' in data) {
    const version = (data as { version: unknown }).version
    if (typeof version === 'number' && version >= 2) {
      throw new SaveRefusal('SAVE_VERSION_UNSUPPORTED', `version ${version} is newer than 1`)
    }
  }
  const parsed = CitySaveSchema.safeParse(data)
  if (!parsed.success) throw new SaveRefusal('SAVE_INVALID', 'the save does not match the schema')
  const save = parsed.data
  if (save.demo !== null) {
    if (save.demo.state.length > SAVE_MAX_STATE_CHARS) {
      throw new SaveRefusal('SAVE_TOO_LARGE', `demo.state is ${save.demo.state.length} characters, over the ${SAVE_MAX_STATE_CHARS} cap`)
    }
    if (save.mode !== 'demo') throw new SaveRefusal('SAVE_INVALID', 'a live save holds no demo block')
  }
  return save
}

/** Load one save JSON for the runtime (CITY-RUNTIME-R003.1). */
export function loadCity(json: string): CitySave {
  return loadSave(json)
}

// spec: CITY-RUNTIME-R003.2
/** The one demo slot's `localStorage` key. */
export const SAVE_STORAGE_KEY = 'arbora-city.save.demo'

/** The storage surface the demo slot writes through: `localStorage` or a stub. */
export interface SaveStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

/**
 * Write the demo save to the one slot, replacing the previous one
 * (CITY-RUNTIME-R003.2). A full `localStorage` refuses `SAVE_STORAGE_FULL`.
 */
export function writeDemoSave(json: string, storage: SaveStorage = globalThis.localStorage): void {
  try {
    storage.setItem(SAVE_STORAGE_KEY, json)
  } catch {
    throw new SaveRefusal('SAVE_STORAGE_FULL', 'the storage is full')
  }
}

/** Read the one demo slot; null when nothing is saved. */
export function readDemoSave(storage: SaveStorage = globalThis.localStorage): string | null {
  return storage.getItem(SAVE_STORAGE_KEY)
}

/**
 * Load one demo save and check its digest (CITY-RUNTIME-R003.2): the state
 * behind `demo.state` must digest to `demo.digest`, or the load refuses
 * `SAVE_DIGEST_MISMATCH` and the caller keeps the running city unchanged.
 */
export function loadDemoSave(json: string): CitySave {
  const save = loadCity(json)
  if (save.demo !== null) {
    const restored = deserializeSimState(save.demo.state)
    if (simStateDigest(restored) !== save.demo.digest) {
      throw new SaveRefusal('SAVE_DIGEST_MISMATCH', 'the demo state does not digest to the saved digest')
    }
  }
  return save
}

// spec: CITY-WORLD-R122
// ---- The one save store of the spine ---------------------------------------

/** The one save store's key prefix: every world record of the spine lives under it. */
export const WORLD_SAVE_PREFIX = 'arbora-city.world:'

/**
 * One world record's key: the play instance, the world identity — the spine's
 * planet or settlement id — and the record kind when there is one. One save
 * per body and instance (CITY-WORLD-R122).
 */
export function worldSaveKey(instance: string, worldId: string, kind = ''): string {
  return `${WORLD_SAVE_PREFIX}${instance}:${worldId}${kind ? `:${kind}` : ''}`
}

/** Read one world record; null when nothing is stored or the storage refuses. */
export function readWorldRecord(key: string, storage: SaveStorage = globalThis.localStorage): string | null {
  try {
    return storage.getItem(key)
  } catch {
    return null
  }
}

/** Write one world record; false when the storage refuses. */
export function writeWorldRecord(key: string, json: string, storage: SaveStorage = globalThis.localStorage): boolean {
  try {
    storage.setItem(key, json)
    return true
  } catch {
    return false
  }
}