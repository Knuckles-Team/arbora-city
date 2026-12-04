/**
 * @file alertLevel.ts
 * @description The city-wide alert level (CITY-CONTROL-R003.3): the security stream of the last 15 minutes read as a
 * level from 0 to 4. The level is a display encoding of the stream; it decides nothing and starts no action. The
 * pure function reads a window; `stepAlertLevel` adds the rule that the shown level drops by at most 1 per 5 minutes.
 */
// spec: CITY-CONTROL-R003.3

/** One security-stream entry the level reads: an `alert` or a `security_audit`. */
export interface AlertInput {
  kind: 'alert' | 'security_audit'
  /** Simulation milliseconds the entry arrived at. */
  atMs: number
  /** `security_audit`: `deny`, `warn` or other; `alert`: unused. */
  verdict?: string
  /** `alert`: `info`, `warning` or `critical`. */
  severity?: string
  /** `alert`: `firing` or `resolved`. */
  state?: string
  /** `alert`: the identity of one alert (its subject and rule), so a resolve ends the matching fire. */
  key?: string
}

export const ALERT_WINDOW_MS = 15 * 60_000
export const ALERT_DROP_MS = 5 * 60_000
export const ALERT_WORDS = ['Calm', 'Watch', 'Elevated', 'High', 'Severe'] as const

/** The level the window alone gives, before the slow drop. */
export function alertLevel(events: readonly AlertInput[], nowMs: number): number {
  const window = events.filter((e) => nowMs - e.atMs <= ALERT_WINDOW_MS && e.atMs <= nowMs)
  // An alert counts while it is firing: its latest entry in the window is `firing`.
  const latest = new Map<string, AlertInput>()
  for (const e of window) if (e.kind === 'alert') latest.set(e.key ?? `${e.severity}`, e)
  const firing = [...latest.values()].filter((e) => e.state === 'firing')
  const critical = firing.filter((e) => e.severity === 'critical').length
  const warning = firing.filter((e) => e.severity === 'warning').length
  const deny = window.filter((e) => e.kind === 'security_audit' && e.verdict === 'deny').length
  const warn = window.filter((e) => e.kind === 'security_audit' && e.verdict === 'warn').length
  if (critical >= 2 || deny >= 10) return 4
  if (critical >= 1 || deny >= 3) return 3
  if (deny >= 1 || warn + warning >= 3) return 2
  if (warn + warning >= 1) return 1
  return 0
}

/** The shown level and when it last changed. */
export interface AlertShown {
  level: number
  changedAtMs: number
}

/** The level to show: a rise shows at once, a fall steps down by 1 once 5 minutes have passed since the last change. */
export function stepAlertLevel(shown: AlertShown, raw: number, nowMs: number): AlertShown {
  if (raw > shown.level) return { level: raw, changedAtMs: nowMs }
  if (raw < shown.level && nowMs - shown.changedAtMs >= ALERT_DROP_MS) return { level: shown.level - 1, changedAtMs: nowMs }
  return shown
}

/** The HUD text of a level: the number, its word and one bar per level. */
export function alertText(level: number): string {
  return `${level} ${ALERT_WORDS[level] ?? ALERT_WORDS[0]} ${'|'.repeat(level)}`
}
