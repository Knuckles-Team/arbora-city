/**
 * @file bugReport.test.ts
 * @description CITY-RUNTIME-R002.4: a bug report bundle replays offline, and a
 * divergence exits 5 with its tick.
 */
// spec: CITY-RUNTIME-R002.4
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { applyEvent } from '../../../src/engine/core/effects'
import { exportBugReport, parseBugReport, type BugReport } from '../../../src/engine/runtime/bugReport'
import { stateDigest } from '../../../src/engine/runtime/digest'
import { InputLog } from '../../../src/engine/runtime/inputLog'
import { bootWorld, createSimTicker, type DigestRecord } from '../../../src/engine/runtime/replay'
import { PACKAGE_VERSION } from '../../../src/engine/runtime/version'
import { createDemoSource } from '../../../src/source/demo/index'
import { parseScenario } from '../../../src/source/scenario'
import { ensureBuilt } from '../../support/build'
import { REPO_ROOT } from '../../support/kit'

const outage = parseScenario(JSON.parse(readFileSync(join(REPO_ROOT, 'scenarios', 'outage.json'), 'utf8')))

/** A headless demo run of `outage` at seed 7 from 22:00, exported at `until`. */
function run(until: number): BugReport {
  const source = createDemoSource(7, { scenario: outage })
  bootWorld(7, null, { timeOfDayS: 22 * 3600 })
  const log = new InputLog()
  const digests: DigestRecord[] = []
  const ticker = createSimTicker((tick) => {
    const events = source.player!.advance(tick)
    if (events.length > 0) {
      log.append({ tick, kind: 'events', payload: { substep: ticker.substeps, events } })
      for (const e of events) applyEvent(e)
    }
    if (tick % 100 === 0) digests.push({ tick, digest: stateDigest() })
  })
  // A dispatched task half-way through enters the log as an input.
  while (ticker.tick < until) {
    if (ticker.tick === 300) log.append({ tick: 301, kind: 'input', payload: { substep: ticker.substeps, action: { type: 'dispatch' } } })
    ticker.substep(4)
  }
  return exportBugReport(
    { seed: 7, mode: 'demo', backend: 'webgl', tier: 'low', start: { timeOfDayS: 22 * 3600, speed: 4, layout: null }, inputLog: log.entries(), digests, perf: {} },
    ticker.tick,
  ).bundle
}

/** Run `scripts/replay.mjs` on `bundle`. */
function replayCli(dir: string, name: string, bundle: unknown): { status: number | null; out: string } {
  const path = join(dir, name)
  writeFileSync(path, typeof bundle === 'string' ? bundle : JSON.stringify(bundle))
  const result = spawnSync('node', [join(REPO_ROOT, 'scripts', 'replay.mjs'), path], { encoding: 'utf8' })
  return { status: result.status, out: `${result.stdout}${result.stderr}` }
}

describe('the bug report', () => {
  // spec: CITY-RUNTIME-R002.4
  it('bundle_replays_and_divergence_exits_five', () => {
    ensureBuilt()
    const pkg = JSON.parse(execFileSync('node', ['-p', 'JSON.stringify(require("./package.json"))'], { cwd: REPO_ROOT, encoding: 'utf8' })) as { version: string }
    expect(PACKAGE_VERSION).toBe(pkg.version)

    const bundle = run(600)
    expect(bundle).toMatchObject({ version: 1, packageVersion: pkg.version, seed: 7, mode: 'demo', startSave: null, frame: null })
    expect(bundle.digests).toHaveLength(6)
    expect(parseBugReport(JSON.parse(JSON.stringify(bundle)))).toEqual(bundle)

    const dir = mkdtempSync(join(tmpdir(), 'city-report-'))
    try {
      // An exported bundle replays with exit 0.
      expect(replayCli(dir, 'ok.json', bundle)).toMatchObject({ status: 0 })

      // One altered input exits 5 and prints the first digest tick after it.
      const altered = structuredClone(bundle)
      const entry = altered.inputLog.find((e) => e.kind === 'events' && e.payload.events.some((ev) => ev.attrs.severity === 'critical'))!
      if (entry.kind !== 'events') throw new Error('no critical alert')
      entry.payload.events = entry.payload.events.map((ev) => (ev.attrs.severity === 'critical' ? { ...ev, attrs: { ...ev.attrs, severity: 'info' } } : ev))
      const firstAfter = Math.ceil((entry.tick + 1) / 100) * 100
      const diverged = replayCli(dir, 'altered.json', altered)
      expect(diverged.status).toBe(5)
      expect(diverged.out).toContain(`tick ${firstAfter}`)

      // A malformed bundle exits 2.
      expect(replayCli(dir, 'bad.json', { version: 2 }).status).toBe(2)
      expect(replayCli(dir, 'junk.json', 'not json').status).toBe(2)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }

    // A live bundle holds no secret-named key.
    const secret = run(100)
    const live = exportBugReport(
      {
        ...secret,
        mode: 'live',
        inputLog: secret.inputLog.map((entry) =>
          entry.kind === 'events' ? { ...entry, payload: { ...entry.payload, events: entry.payload.events.map((ev) => ({ ...ev, attrs: { ...ev.attrs, token: 't', Password: 'p' } })) } } : entry,
        ),
      },
      100,
    ).bundle
    const text = JSON.stringify(live)
    expect(text).not.toMatch(/"(token|secret|password|authorization|cookie)"/i)
    expect(text).toContain('"rule"')
  }, 300_000)
})
