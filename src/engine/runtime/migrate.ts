/**
 * @file migrate.ts
 * @description CITY-RUNTIME-R004.2: a save is verified, version-checked and
 * upgraded on load. The save's version is read first: a newer version
 * refuses `SAVE_VERSION_NEWER` and names both numbers; an older one runs the
 * hand-written chain `vN` to `vN+1`, each step a pure function with its
 * fixture. The chain keeps the original text as a pre-migration copy, so a
 * step that throws restores that copy and refuses `SAVE_MIGRATION_FAILED`.
 * The loaded state is validated again (`validateSave` checks the stored
 * digest and the schema) and its digest recorded.
 */
// spec: CITY-RUNTIME-R004.2

import { loadDemoSave, SaveRefusal, type CitySave } from './save'

/** The save version the running game reads and writes. */
export const CURRENT_SAVE_VERSION = 1

/** One hand-written step of the migration chain, with its fixture. */
export interface MigrationStep {
  from: number
  to: number
  /** The pure upgrade of one save text to the next version. */
  migrate: (json: string) => string
  /** The fixture pair the hand-written step is verified with. */
  fixture: { before: string; after: string }
}

// spec: CITY-RUNTIME-R004.2 — the hand-written chain, one function per version step.

/** A save without a version field is the legacy version 0; the step stamps version 1. */
const migrateV0ToV1 = (json: string): string => {
  const data = JSON.parse(json) as Record<string, unknown>
  return JSON.stringify({ ...data, version: 1 })
}

/** The hand-written chain; scripts are written with their fixtures, not generated. */
export const MIGRATION_STEPS: readonly MigrationStep[] = [
  {
    from: 0,
    to: 1,
    migrate: migrateV0ToV1,
    fixture: {
      before: '{"mode":"demo","seed":42,"tick":0}',
      after: '{"mode":"demo","seed":42,"tick":0,"version":1}',
    },
  },
]

/** The result of one version check and migration run. */
export interface MigrateResult {
  /** The save text at the running version. */
  json: string
  /** The validated save at the running version. */
  save: CitySave
  fromVersion: number
  toVersion: number
  /** True when the chain ran at least one step. */
  migrated: boolean
  /** The original text, kept as the pre-migration copy. */
  preMigrationCopy: string
}

/** The save version of one save text; a text without a version is the legacy version 0. */
export function readSaveVersion(json: string): number {
  let data: unknown
  try {
    data = JSON.parse(json)
  } catch {
    throw new SaveRefusal('SAVE_INVALID', 'the save text is not JSON')
  }
  if (data !== null && typeof data === 'object' && 'version' in data) {
    const version = (data as { version: unknown }).version
    if (typeof version === 'number') return version
  }
  return 0
}

/**
 * Version-checks one save text, runs the chain when it is older, and
 * validates the loaded state. A newer version refuses `SAVE_VERSION_NEWER`
 * and names both numbers; a step that throws restores the pre-migration
 * copy and refuses `SAVE_MIGRATION_FAILED`, so no data is lost.
 */
export function migrateSave(json: string, deps: { steps?: readonly MigrationStep[] } = {}): MigrateResult {
  const fromVersion = readSaveVersion(json)
  if (fromVersion > CURRENT_SAVE_VERSION) {
    throw new SaveRefusal(
      'SAVE_VERSION_NEWER',
      `the save is version ${fromVersion} and the running game saves version ${CURRENT_SAVE_VERSION}`,
    )
  }
  let text = json
  let version = fromVersion
  while (version < CURRENT_SAVE_VERSION) {
    const step = (deps.steps ?? MIGRATION_STEPS).find((candidate) => candidate.from === version)
    if (!step) {
      throw new SaveRefusal('SAVE_MIGRATION_FAILED', `no migration step leads from version ${version}; the pre-migration copy is kept`)
    }
    try {
      text = step.migrate(text)
    } catch (err) {
      throw new SaveRefusal(
        'SAVE_MIGRATION_FAILED',
        `the step from version ${version} failed; the pre-migration copy is kept: ${err instanceof Error ? err.message : String(err)}`,
      )
    }
    version = step.to
  }
  // The loaded state is validated again: the stored digest and the schema.
  const save = validateSave(text)
  return {
    json: text,
    save,
    fromVersion,
    toVersion: CURRENT_SAVE_VERSION,
    migrated: fromVersion < CURRENT_SAVE_VERSION,
    preMigrationCopy: json,
  }
}

/**
 * The stored digest and the schema of one save text, before any state is
 * touched: the state behind `demo.state` must digest to `demo.digest`, or
 * the load refuses `SAVE_DIGEST_MISMATCH`, and a parse failure refuses
 * `SAVE_INVALID`.
 */
export function validateSave(json: string): CitySave {
  return loadDemoSave(json)
}