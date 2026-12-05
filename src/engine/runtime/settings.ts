// spec: CITY-RUNTIME-R006
/**
 * @file settings.ts
 * @description Player settings persist and fall back to defaults. The player
 * settings are render quality tier, simulation speed, clock format, master
 * volume from 0 to 100 and touch handedness. This module reads them from the
 * `localStorage` key `arbora-city.settings.v1` and validates each field with
 * one zod schema. A missing or malformed file, or an out-of-range field, falls
 * back to that field's default (`medium`, 1.0, `24h`, 80, `right`) and logs
 * `SETTINGS_DEFAULTED` with the field. A change writes the file at once. URL
 * parameters of CITY-PACKAGE-R004.2 override a stored value for the session
 * only. Caller chain: `mountCity` -> `createCityRuntime` -> `loadSettings`;
 * the settings panel -> `saveSettings`.
 */
import { z } from 'zod'
import { parseEmbedQuery } from '../../embed/query'

/** The one `localStorage` key the settings live under. */
export const SETTINGS_KEY = 'arbora-city.settings.v1'

/** The player settings. */
export interface PlayerSettings {
  /** The render quality tier. */
  quality: 'low' | 'medium' | 'high'
  /** The simulation speed; the default 1.0 is 60 game minutes per real minute. */
  speed: number
  /** The clock format. */
  clockFormat: '12h' | '24h'
  /** The master volume, 0 to 100. */
  volume: number
  /** The touch handedness. */
  handedness: 'left' | 'right'
}

/** One zod schema with the per-field validators. */
export const PlayerSettingsSchema = z.object({
  quality: z.enum(['low', 'medium', 'high']),
  speed: z.number().positive(),
  clockFormat: z.enum(['12h', '24h']),
  volume: z.number().int().min(0).max(100),
  handedness: z.enum(['left', 'right']),
})

/** The per-field defaults: `medium`, 1.0, `24h`, 80, `right`. */
export const PLAYER_SETTINGS_DEFAULTS: PlayerSettings = Object.freeze({
  quality: 'medium',
  speed: 1,
  clockFormat: '24h',
  volume: 80,
  handedness: 'right',
}) satisfies PlayerSettings

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Log the one refusal label with the field that fell back. */
function logDefaulted(field: string): void {
  console.warn('SETTINGS_DEFAULTED', field)
}

/** Read the stored file; a missing or malformed file reads as none. */
function readStored(): Record<string, unknown> | null {
  if (typeof localStorage === 'undefined') return null
  const text = localStorage.getItem(SETTINGS_KEY)
  if (text === null) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return null
  }
  return isPlainObject(parsed) ? parsed : null
}

/** Validate one field; every fault falls back to that field's default. */
function fieldOrDefault<K extends keyof PlayerSettings>(key: K, stored: Record<string, unknown> | null): PlayerSettings[K] {
  if (stored === null) {
    logDefaulted(key)
    return PLAYER_SETTINGS_DEFAULTS[key]
  }
  const field = PlayerSettingsSchema.shape[key].safeParse(stored[key])
  if (field.success) return field.data as PlayerSettings[K]
  logDefaulted(key)
  return PLAYER_SETTINGS_DEFAULTS[key]
}

/** Validate each field; every fault falls back to that field's default. */
function mergeWithDefaults(stored: Record<string, unknown> | null): PlayerSettings {
  return {
    quality: fieldOrDefault('quality', stored),
    speed: fieldOrDefault('speed', stored),
    clockFormat: fieldOrDefault('clockFormat', stored),
    volume: fieldOrDefault('volume', stored),
    handedness: fieldOrDefault('handedness', stored),
  }
}

/**
 * Load the player settings. `search` is the page query (CITY-PACKAGE-R004.2):
 * its `speed` and `quality` override the stored values for the session only;
 * nothing is written.
 */
export function loadSettings(search?: string): PlayerSettings {
  const settings = mergeWithDefaults(readStored())
  if (search === undefined) return settings
  let query
  try {
    query = parseEmbedQuery(search)
  } catch {
    // A bad query refuses the page at boot (CITY-PACKAGE-R004.2); the settings
    // simply keep the stored values.
    return settings
  }
  // speed 0 starts paused (session state, not a speed) and `auto` quality is
  // no tier; neither overrides a stored value.
  if (query.speed === 1 || query.speed === 2 || query.speed === 4) settings.speed = query.speed
  if (query.quality === 'low' || query.quality === 'medium' || query.quality === 'high') settings.quality = query.quality
  return settings
}

/** A change writes the file at once. */
export function saveSettings(settings: PlayerSettings): void {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}
