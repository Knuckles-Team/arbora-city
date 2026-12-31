/**
 * @file query.ts
 * @description `parseEmbedQuery`: the URL parameters of the embed page
 * (CITY-PACKAGE-R004.2). Six parameters select the seed, scenario, speed,
 * time of day, quality and source; `hud`, `renderer`, `record` and `replay`
 * pass through to their owning rows. Anything else refuses by name.
 */
import { EmbedQueryError } from './errors'

export type EmbedQuality = 'low' | 'medium' | 'high' | 'auto'
export type EmbedSourceKind = 'demo' | 'host'
export type EmbedSpeed = 0 | 1 | 2 | 4

/** The parsed page query. */
export interface EmbedQuery {
  seed: number
  /** A bundled scenario id or a same-origin path under `scenarios/`, or null. */
  scenario: string | null
  speed: EmbedSpeed
  /** The start time of day, `HH:MM` on 24 hours. */
  time: string
  quality: EmbedQuality
  source: EmbedSourceKind
  /** The names other rows own, passed through unparsed. */
  passthrough: Partial<Record<(typeof PASSTHROUGH)[number], string>>
}

// spec: CITY-PACKAGE-R004.2, CITY-PACKAGE-R007.5
const OWNED = ['seed', 'scenario', 'speed', 'time', 'quality', 'source'] as const
const PASSTHROUGH = ['hud', 'renderer', 'record', 'replay', 'sandbox', 'profile', 'mods'] as const
/**
 * The parameters the platform owns when the source is the host. The seed is
 * not one of them: every mount names the seed of its world, either source
 * (CITY-PACKAGE-R004.2 — world identity is never implicit).
 */
const DEMO_ONLY = ['scenario', 'speed', 'time'] as const

export const SEED_MAX = 4294967295
const SCENARIO_ID = /^[a-z0-9-]{1,48}$/
const SCENARIO_PATH = /^\/?scenarios\/[a-z0-9][a-z0-9._-]{0,63}\.json$/
const REPLAY_PATH = /^\/?[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*\.json$/
const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/

export interface ParseEmbedQueryOptions {
  /** Whether the host object exists (after the 2000 ms wait when it was absent at load). */
  hostPresent?: boolean
}

/** Parse `location.search`. Throws `EmbedQueryError` naming the first bad parameter. */
export function parseEmbedQuery(search: string, options: ParseEmbedQueryOptions = {}): EmbedQuery {
  const params = new URLSearchParams(search)
  const seen = new Set<string>()
  for (const name of params.keys()) {
    if (seen.has(name)) throw new EmbedQueryError('BAD_QUERY', name, 'repeated parameter')
    seen.add(name)
    if (!(OWNED as readonly string[]).includes(name) && !(PASSTHROUGH as readonly string[]).includes(name)) {
      throw new EmbedQueryError('BAD_QUERY', name, 'unknown parameter')
    }
  }

  const seedText = params.get('seed')
  // Every mount names the seed of its world: the missing seed refuses by name.
  if (seedText === null) throw new EmbedQueryError('BAD_QUERY', 'seed', 'required: every city names the seed of its world')
  if (!/^\d{1,10}$/.test(seedText) || Number(seedText) > SEED_MAX) {
    throw new EmbedQueryError('BAD_QUERY', 'seed', `an integer from 0 to ${SEED_MAX}`)
  }
  const seed = Number(seedText)

  const scenario = params.get('scenario')
  if (scenario !== null && !SCENARIO_ID.test(scenario) && !SCENARIO_PATH.test(scenario)) {
    throw new EmbedQueryError('BAD_QUERY', 'scenario', 'a bundled id or a same-origin path under scenarios/')
  }

  const speedText = params.get('speed')
  let speed: EmbedSpeed = 1
  if (speedText !== null) {
    // 0 starts paused, and only the local sandbox may ask for it (CITY-CONTROL-R004.4).
    const paused = speedText === '0' && params.get('sandbox') === '1'
    if (!paused && speedText !== '1' && speedText !== '2' && speedText !== '4') throw new EmbedQueryError('BAD_QUERY', 'speed', '1, 2 or 4')
    speed = Number(speedText) as EmbedSpeed
  }

  const time = params.get('time') ?? '08:00'
  if (!TIME.test(time)) throw new EmbedQueryError('BAD_QUERY', 'time', 'HH:MM on 24 hours')

  const quality = params.get('quality') ?? 'auto'
  if (quality !== 'low' && quality !== 'medium' && quality !== 'high' && quality !== 'auto') {
    throw new EmbedQueryError('BAD_QUERY', 'quality', 'low, medium, high or auto')
  }

  const sourceText = params.get('source')
  if (sourceText !== null && sourceText !== 'demo' && sourceText !== 'host') {
    throw new EmbedQueryError('BAD_QUERY', 'source', 'demo or host')
  }
  const hostPresent = options.hostPresent ?? false
  const source: EmbedSourceKind = sourceText ?? (hostPresent ? 'host' : 'demo')
  if (source === 'host') {
    // The platform owns events and the live clock fixes speed.
    for (const name of DEMO_ONLY) {
      if (params.has(name)) throw new EmbedQueryError('DEMO_ONLY_PARAM', name, 'only the demo source takes this parameter')
    }
    // Never falls back to demo.
    if (!hostPresent) throw new EmbedQueryError('HOST_MISSING', 'source', 'the host provided no Arbora connection')
  }

  // spec: CITY-RUNTIME-R002.7 -- `record=1` keeps the whole run; `replay` plays a same-origin bundle of the demo only.
  const record = params.get('record')
  if (record !== null && record !== '1') throw new EmbedQueryError('BAD_QUERY', 'record', '1')
  const replay = params.get('replay')
  if (replay !== null) {
    if (!REPLAY_PATH.test(replay) || replay.includes('..')) throw new EmbedQueryError('BAD_QUERY', 'replay', 'a same-origin path to a .json bundle')
    if (sourceText === 'host' || scenario !== null) throw new EmbedQueryError('BAD_QUERY', 'replay', 'a replay takes no host source and no scenario')
  }

  const passthrough: EmbedQuery['passthrough'] = {}
  for (const name of PASSTHROUGH) {
    const value = params.get(name)
    if (value !== null) passthrough[name] = value
  }
  return { seed, scenario, speed, time, quality, source, passthrough }
}

/** `HH:MM` as in-game seconds since midnight. */
export function timeOfDaySeconds(time: string): number {
  const match = TIME.exec(time)
  if (!match) throw new EmbedQueryError('BAD_QUERY', 'time', 'HH:MM on 24 hours')
  return Number(match[1]) * 3600 + Number(match[2]) * 60
}
