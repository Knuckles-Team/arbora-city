/**
 * @file scenarios.test.ts
 * @description CITY-SOURCE-R011.3: the 14 bundled scenarios cover every stream
 * kind of the coverage manifest and every event state the row lists.
 */
// spec: CITY-SOURCE-R011.3
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BUNDLED_SCENARIO_IDS } from '../../src/embed/scenarioLoader'
import { loadCatalog } from '../../src/engine/mapping/catalog'
import { buildCoverage } from '../../src/engine/mapping/coverage'
import { createDemoSource } from '../../src/source/demo/index'
import { parseScenario, type Scenario, type ScenarioStep } from '../../src/source/scenario'

const DIR = join(__dirname, '..', '..', 'scenarios')

type Cover = { name: string; holds: (steps: readonly ScenarioStep[]) => boolean }
const event = (s: ScenarioStep) => (s.stream === 'events.list' ? s.entry : null)
const has = (kind: string, test: (e: NonNullable<ReturnType<typeof event>>) => boolean): Cover['holds'] => (steps) =>
  steps.some((s) => {
    const e = event(s)
    return e !== null && e.kind === kind && test(e)
  })
const state = (kind: string, value: string): Cover => ({ name: `${kind} ${value}`, holds: has(kind, (e) => e.state === value) })
const attr = (kind: string, key: string, value: unknown): Cover => ({
  name: `${kind} ${key}=${String(value)}`,
  holds: has(kind, (e) => e.attrs[key] === value),
})

/** Every state CITY-SOURCE-R011.3 lists. */
const COVERS: Cover[] = [
  state('admission', 'admitted'),
  { name: 'admission refused with a code', holds: has('admission', (e) => e.state === 'refused' && typeof e.refusal === 'string') },
  { name: 'admission rate_limited at 5', holds: has('admission', (e) => e.state === 'rate_limited' && e.attrs.queue_depth === 5) },
  { name: 'admission rate_limited at 40', holds: has('admission', (e) => e.state === 'rate_limited' && e.attrs.queue_depth === 40) },
  ...['pending', 'running', 'passed', 'failed', 'waived'].map((v) => state('release_gate', v)),
  ...['success', 'failure', 'running'].map((v) => state('ci_gate', v)),
  {
    name: 'ci_gate with 3 gate names',
    holds: (steps) => new Set(steps.flatMap((s) => (event(s)?.kind === 'ci_gate' ? [String(event(s)?.attrs.gate)] : []))).size >= 3,
  },
  ...['info', 'warning', 'critical'].map((v) => ({
    name: `alert firing at ${v}`,
    holds: has('alert', (e) => e.state === 'firing' && e.attrs.severity === v),
  })),
  state('alert', 'resolved'),
  attr('security_audit', 'verdict', 'deny'),
  attr('security_audit', 'verdict', 'warn'),
  attr('security_audit', 'action', 'secret_read'),
  ...['proposed', 'approved', 'applied', 'rejected', 'failed'].map((v) => state('remediation', v)),
  ...['approved', 'vetoed', 'applied'].map((v) => state('evolution_proposal', v)),
  attr('a2a_handoff', 'direction', 'out'),
  attr('a2a_handoff', 'direction', 'in'),
  state('a2a_handoff', 'failed'),
  state('a2a_handoff', 'rejected'),
  state('sandbox', 'started'),
  state('sandbox', 'finished'),
  { name: 'decision with a verdict', holds: has('decision', (e) => typeof e.attrs.verdict === 'string') },
  state('decision', 'abstained'),
  { name: 'one query visit', holds: has('query', () => true) },
  ...(['ok', 'refused', 'error'] as const).map((v) => ({
    name: `activity ${v}`,
    holds: (steps: readonly ScenarioStep[]) => steps.some((s) => s.stream === 'fleet.city.activity' && s.entry.outcome === v),
  })),
  { name: 'activity sandboxed', holds: (steps) => steps.some((s) => s.stream === 'fleet.city.activity' && s.entry.sandboxed) },
  { name: 'a breaker open', holds: (steps) => steps.some((s) => s.stream === 'fleet.status' && s.entry.breaker === 'open') },
  { name: 'a restart count above 0', holds: (steps) => steps.some((s) => s.stream === 'fleet.status' && s.entry.restarts > 0) },
  {
    name: 'disk usage rising to full',
    holds: (steps) => {
      const disks = steps.flatMap((s) => (s.stream === 'inventory.machines.list' ? [s.entry.observations.disk_used_fraction ?? 0] : []))
      return disks.length > 1 && disks.at(-1) === 1 && disks.every((d, i) => i === 0 || d >= disks[i - 1])
    },
  },
  {
    name: 'a fan speed change',
    holds: (steps) => new Set(steps.flatMap((s) => (s.stream === 'inventory.machines.list' ? [JSON.stringify(s.entry.observations.fan_rpm)] : []))).size > 1,
  },
  {
    name: 'a tunnel down and up',
    holds: (steps) => {
      const states = steps.flatMap((s) => (s.stream === 'inventory.machines.list' && s.entry.observations.tunnel ? [s.entry.observations.tunnel] : []))
      const down = states.indexOf('down')
      return down >= 0 && states.indexOf('up', down) > down
    },
  },
  {
    name: 'a run starts, takes 3 steps and finishes',
    holds: (steps) => {
      const phases = steps.flatMap((s) => (s.stream === 'runs.events' ? [s.entry.phase] : []))
      return phases[0] === 'start' && phases.filter((p) => p === 'step').length >= 3 && phases.at(-1) === 'finish'
    },
  },
  {
    name: '2 visitors',
    holds: (steps) => new Set(steps.flatMap((s) => (s.stream === 'fleet.city.presence' ? [s.entry.id] : []))).size >= 2,
  },
]

/** The covers and stream kinds `steps` misses. */
function missing(steps: readonly ScenarioStep[]): string[] {
  const kinds = new Set(steps.map((s) => s.stream))
  return [
    ...buildCoverage(loadCatalog()).streamKinds.filter((k) => !kinds.has(k as ScenarioStep['stream'])),
    ...COVERS.filter((c) => !c.holds(steps)).map((c) => c.name),
  ]
}

describe('the bundled scenarios', () => {
  // spec: CITY-SOURCE-R011.3
  it('bundled_scenarios_cover_every_kind_and_state', () => {
    const files = readdirSync(DIR).filter((f) => f.endsWith('.json') && !f.startsWith('.'))
    expect(files.map((f) => f.replace(/\.json$/, '')).sort()).toEqual([...BUNDLED_SCENARIO_IDS].sort())
    const scenarios: Scenario[] = files.map((f) => {
      const doc = parseScenario(JSON.parse(readFileSync(join(DIR, f), 'utf8')))
      expect(doc.id).toBe(f.replace(/\.json$/, ''))
      expect(doc.title).toMatch(/CITY-MAPPING-R\d{3}/)
      // Every role subject resolves in the demo fleet, so the source accepts the scenario.
      expect(createDemoSource(42, { scenario: doc }).scenario?.id).toBe(doc.id)
      return doc
    })
    const steps = scenarios.flatMap((s) => s.steps)
    expect(missing(steps)).toEqual([])

    // Removing the one step that covers a state removes the cover.
    const outage = scenarios.find((s) => s.id === 'outage')!
    const resolved = outage.steps.find((s) => s.stream === 'events.list' && s.entry.kind === 'alert' && s.entry.state === 'resolved')!
    expect(missing(steps.filter((s) => s !== resolved))).toEqual(['alert resolved'])
    expect(missing(steps.filter((s) => s.stream !== 'fleet.city.presence'))).toContain('fleet.city.presence')
  })
})
