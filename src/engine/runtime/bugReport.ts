/**
 * @file bugReport.ts
 * @description The bug report bundle (CITY-RUNTIME-R002.4): the seed, the boot
 * inputs, the input log and the digests of a run, so `scripts/replay.mjs`
 * replays it offline and names the first divergent tick. Live bundles drop
 * every secret-named attribute.
 */
// spec: CITY-RUNTIME-R002.4
import { z } from 'zod'
import type { LayoutOverride } from '../core/layoutEdit'
import type { DigestRecord, ReplayBoot } from './replay'
import { createReplay } from './replay'
import type { InputLogEntry } from './inputLog'
import { PACKAGE_VERSION } from './version'

/** Attribute names a live bundle never carries (the secret list of CITY-SOURCE-R001.2). */
const SECRET_KEYS = ['token', 'secret', 'password', 'authorization', 'cookie']

const Entry = z.object({
  tick: z.number().int().min(0),
  kind: z.enum(['input', 'events', 'clock']),
  payload: z.object({ substep: z.number().int().min(0) }).loose(),
})

/** The bundle schema; `scripts/replay.mjs` exits 2 when it refuses. */
export const BugReportSchema = z.object({
  version: z.literal(1),
  packageVersion: z.string().min(1),
  seed: z.number().int().min(0),
  mode: z.enum(['demo', 'live']),
  backend: z.string(),
  tier: z.string(),
  snapshotTransport: z.string(),
  /** The `CitySave` of CITY-RUNTIME-R003.1; null until that save lands, and the run replays from `start`. */
  startSave: z.null(),
  start: z.object({ timeOfDayS: z.number().min(0).max(86400), speed: z.number().min(0), layout: z.unknown().nullable() }),
  inputLog: z.array(Entry),
  /** The session's fixed numbers (CITY-PERF-R014.3); absent in a bundle made before the header. */
  header: z.object({ profile: z.string(), crowdAgents: z.number().int().min(0) }).optional(),
  digests: z.array(z.object({ tick: z.number().int().min(1), digest: z.string().regex(/^[0-9a-f]{16}$/) })),
  perf: z.unknown(),
  frame: z.unknown().nullable(),
})

export type BugReport = Omit<z.infer<typeof BugReportSchema>, 'inputLog' | 'digests' | 'start'> & {
  start: { timeOfDayS: number; speed: number; layout: LayoutOverride | null }
  inputLog: InputLogEntry[]
  digests: DigestRecord[]
}

/** A malformed bundle. */
export class BugReportError extends Error {
  readonly code = 'REPORT_INVALID'
  constructor(reason: string) {
    super(`REPORT_INVALID: ${reason}`)
    this.name = 'BugReportError'
  }
}

export interface BugReportInput {
  seed: number
  mode: 'demo' | 'live'
  backend: string
  tier: string
  start: BugReport['start']
  inputLog: readonly InputLogEntry[]
  header?: { profile: string; crowdAgents: number }
  digests: readonly DigestRecord[]
  perf: unknown
  frame?: unknown
}

/** Drop every secret-named attribute of the logged events. */
function withoutSecrets(entry: InputLogEntry): InputLogEntry {
  if (entry.kind !== 'events') return entry
  const events = entry.payload.events.map((event) => ({
    ...event,
    attrs: Object.fromEntries(Object.entries(event.attrs).filter(([key]) => !SECRET_KEYS.includes(key.toLowerCase()))),
  }))
  return { ...entry, payload: { ...entry.payload, events } }
}

/** Build the bundle and its file name, `arbora-city-report-<tick>.json`. */
export function exportBugReport(input: BugReportInput, tick: number): { filename: string; bundle: BugReport } {
  const bundle: BugReport = {
    version: 1,
    packageVersion: PACKAGE_VERSION,
    seed: input.seed,
    mode: input.mode,
    backend: input.backend,
    tier: input.tier,
    snapshotTransport: 'main-thread',
    startSave: null,
    start: input.start,
    inputLog: input.mode === 'live' ? input.inputLog.map(withoutSecrets) : [...input.inputLog],
    ...(input.header ? { header: input.header } : {}),
    digests: [...input.digests],
    perf: input.perf,
    frame: input.frame ?? null,
  }
  return { filename: `arbora-city-report-${tick}.json`, bundle }
}

/** Parse a bundle; a malformed one refuses `REPORT_INVALID`. */
export function parseBugReport(json: unknown): BugReport {
  const parsed = BugReportSchema.safeParse(json)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    throw new BugReportError(`${issue.path.join('.') || '$'}: ${issue.message}`)
  }
  return parsed.data as unknown as BugReport
}

/** The major version of a package version. */
export const majorOf = (version: string): string => version.split('.')[0]

/** The boot inputs of a bundle for `replay`. */
export function bootOf(bundle: BugReport): ReplayBoot {
  return { timeOfDayS: bundle.start.timeOfDayS, speed: bundle.start.speed }
}

/** Replay a bundle and compare each digest: the first divergent tick, or null when every digest matches. */
export function replayBundle(bundle: BugReport): { divergedAt: number | null; compared: number } {
  const run = createReplay(bundle.seed, bundle.start.layout, bundle.inputLog, bootOf(bundle))
  let compared = 0
  for (const expected of bundle.digests) {
    const got = run.advance(expected.tick).find((d) => d.tick === expected.tick)
    compared++
    if (!got || got.digest !== expected.digest) return { divergedAt: expected.tick, compared }
  }
  return { divergedAt: null, compared }
}
