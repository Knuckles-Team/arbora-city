/**
 * @file scenarios.browser.ts
 * @description CITY-SOURCE-R011.5: every bundled scenario plays in the browser through `openCity` at speed 4 and shows
 * its forms. A recorder installed before the page mounts keeps every distinct state of the scene forms the handle reports,
 * so a form that lasts a few seconds of simulation time is still seen. Each named effect must be present at its step and
 * the effects that a later step ends must be gone at the end; the badge reads `DEMO` throughout.
 */
// spec: CITY-SOURCE-R011, CITY-SOURCE-R011.5, CITY-SOURCE-R006
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test, type Page } from '@playwright/test'
import { BUNDLED_SCENARIO_IDS } from '../src/embed/bundledScenarios'
import { openCity } from './support/openCity'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
interface Step { at_s: number; stream: string; entry: any }
const scenario = (id: string): { duration_s: number; steps: Step[] } => JSON.parse(readFileSync(join(ROOT, 'scenarios', `${id}.json`), 'utf8'))

interface Seen { tick: number; badge: string | null; forms: any; fires: string[] }

/** Record each distinct state of the forms the handle reports, from the moment the handle exists, before the worker starts. */
async function record(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as any
    w.__seen = [] as Seen[]
    let handle: any
    let last = ''
    Object.defineProperty(w, 'arboraCityHandle', {
      configurable: true,
      get: () => handle,
      set: (value) => {
        handle = value
        // The handle emits `state` whenever the scene forms change, so no short-lived form is missed on a slow frame.
        handle.on('state', (s: any) => {
          const key = JSON.stringify([s.forms, s.burningBuildingIds])
          if (key === last) return
          last = key
          w.__seen.push({ tick: s.tick, badge: s.badge, forms: s.forms, fires: s.burningBuildingIds })
        })
      },
    })
  })
}

type Check = { name: string; seen: (f: any, s: Seen) => boolean; after?: number }

/** What the mapping rows say the scene shows for one scenario step. */
function expected(step: Step): Check[] {
  const e = step.entry
  const tick = Math.round(step.at_s * 20)
  const at = (name: string, seen: Check['seen']): Check[] => [{ name: `${name} @${step.at_s}s`, seen, after: tick }]
  const attrs = e.attrs ?? {}
  switch (step.stream) {
    case 'fleet.status':
      return [
        ...(e.breaker === 'open' ? at('beacon red', (f) => Object.values<any>(f.power).some((p) => p.beacon === 'red' && p.lightsOff)) : []),
        ...(e.restarts > 0 ? at('beacon flickers', (f) => Object.values<any>(f.power).some((p) => p.flickering)) : []),
      ]
    case 'fleet.city.activity':
      return [
        ...at(`van ${e.outcome}`, (f) => f.vans.some((v: any) => v.colour === { ok: 'green', refused: 'amber', error: 'red' }[e.outcome as string] && v.tool === e.tool)),
        ...(e.sandboxed ? at('van in the fence', (f) => f.vans.some((v: any) => v.inFence)) : []),
      ]
    case 'runs.events':
      return e.phase === 'start'
        ? at('bus line', (f) => Object.keys(f.buses).includes(e.run))
        : e.phase === 'step'
          ? at(`bus at ${e.node}`, (f) => f.buses[e.run]?.stops.includes(e.node) === true)
          : []
    case 'inventory.machines.list': {
      const o = e.observations ?? {}
      return [
        ...at('machine form', (f) => f.machines[e.id] !== undefined),
        ...(o.disk_used_fraction >= 0.8 ? at('landfill', (f) => f.machines[e.id]?.landfillM > 0) : []),
        ...(o.disk_used_fraction >= 0.95 ? at('landfill smokes', (f) => f.machines[e.id]?.smoking === true) : []),
        ...(Array.isArray(o.fan_rpm) ? at('cooling towers', (f) => f.machines[e.id]?.towers.length === o.fan_rpm.length) : []),
        ...(o.tunnel === 'up' ? at('subway line', (f) => f.tunnels[e.id]?.kind === 'subway') : []),
        ...(o.tunnel === 'down' ? at('subway line closed', (f) => f.tunnels[e.id] === undefined) : []),
      ]
    }
    case 'work.items.list':
      return at(`site ${e.state}`, (f) => f.sites[e.id] !== undefined && (e.state !== 'claimed' || f.sites[e.id].crew) && (e.state !== 'done' || f.sites[e.id].complete))
    case 'ingest.jobs.list':
      return e.state === 'running' ? at('freight train', (f) => f.trains[e.id]?.wagons === Math.min(12, e.batches)) : []
    case 'a2a.peer.list':
      return at('airport gate', (f) => f.airport.gates.includes(e.id))
    case 'evolution.proposals.list':
      return at('blueprint', (f) => f.blueprints[e.id] !== undefined)
    case 'fleet.city.presence':
      return at('visitor', (f) => f.visitors[e.id] !== undefined)
    case 'events.list':
      break
    default:
      return []
  }
  const state = e.state
  switch (e.kind) {
    case 'admission':
      return at(`toll ${state}`, (f) => (state === 'admitted' ? f.toll.through > 0 : state === 'refused' ? f.toll.placards.length > 0 : f.toll.held > 0 || f.toll.queue > 0))
    case 'release_gate':
      return [
        ...at(`bridge ${state}`, (f) => (state === 'pending' || state === 'running' ? f.bridge.raised : state === 'passed' ? !f.bridge.raised : state === 'failed' ? f.bridge.raised && f.bridge.light === 'red' : !f.bridge.raised && f.bridge.light === 'amber')),
        ...(state === 'passed' ? at('festival', (f) => f.festivals.active.some((x: any) => x.bunting === Math.min(12, attrs.components.length))) : []),
      ]
    case 'ci_gate':
      return at(`booth ${attrs.gate} ${state}`, (f) => f.booths[attrs.gate]?.colour === { success: 'green', failure: 'red', running: 'amber' }[state as string])
    case 'alert':
      return state === 'firing' ? at('fire truck out', (f) => Object.values<any>(f.fireTrucks).some((t) => t.stage === 'out')) : at('fire truck returns', (f) => Object.values<any>(f.fireTrucks).some((t) => t.stage === 'returning'))
    case 'security_audit':
      return [
        ...at('police car', (f) => f.police.length > 0),
        ...(attrs.verdict === 'deny' ? at('police lights', (f) => f.police.some((p: any) => p.lights)) : []),
        ...(attrs.action === 'secret_read' ? at('armoured van', (f) => f.armouredVans.length > 0) : []),
      ]
    case 'remediation':
      return at(`ambulance ${state}`, (f) => Object.values<any>(f.ambulances).some((a) => a.stage === { proposed: 'parked', approved: 'driving' }[state as string] || (a.stage === 'returned' && a.cross === ({ applied: 'green', rejected: 'grey', failed: 'grey' } as any)[state])))
    case 'evolution_proposal':
      return state === 'vetoed' || attrs.decision === 'veto'
        ? at('torn blueprint', (f) => Object.values<any>(f.blueprints).some((b) => b.torn))
        : state === 'published'
          ? at('crane', (f) => Object.values(f.cranes).includes('working'))
          : state === 'champion'
            ? at('crane complete', (f) => Object.values(f.cranes).includes('complete'))
            : []
    case 'a2a_handoff':
      return at(`flight ${state}`, (f) => f.airport.flights.some((x: any) => x.peer === attrs.peer && x.direction === (attrs.direction === 'in' ? 'arrival' : 'departure') && x.turnedBack === (state === 'failed' || state === 'rejected')))
    case 'sandbox':
      return state === 'started' ? at('test track vehicle', (f) => f.track.vehicles[attrs.run] === true) : at('test track finished', (f) => f.track.finished.some((x: any) => x.run === attrs.run))
    case 'query':
      return at('library visitor', (f) => f.library.length > 0)
    case 'decision':
      return at('courthouse card', (f) => f.courthouse.bells > 0)
    default:
      return []
  }
}

// spec: CITY-SOURCE-R011.5
test('every_bundled_scenario_plays_and_shows_its_forms', async ({ page }) => {
  test.setTimeout(900_000)
  await record(page)
  for (const id of BUNDLED_SCENARIO_IDS) {
    const doc = scenario(id)
    const handle = await openCity(page, { seed: 42, scenario: id, speed: 4, quality: 'low' })
    expect((await handle.getState()).scenarioState).toBe('Playing')
    // The badge and the banner say it is a demo from the first frame.
    await expect(page.locator('[data-testid=demo-badge]')).toHaveText('DEMO')
    await expect(page.locator('.city-banner')).toHaveText('Demo city: no Arbora connection')
    const ticks = Math.round(doc.duration_s * 20)
    const alerts = doc.steps.filter((s) => s.stream === 'events.list' && s.entry.kind === 'alert')
    const fires = alerts.filter((s) => s.entry.state === 'firing' && s.entry.attrs.severity !== 'info')
    if (fires.length > 0) {
      // The fire burns at its subject building from its step (CITY-MAPPING-R002.10) ...
      await expect.poll(async () => (await handle.getState()).burningBuildingIds.length, { timeout: 120_000 }).toBeGreaterThan(0)
    }
    await expect.poll(async () => (await handle.getState()).tick, { timeout: 300_000, intervals: [1000] }).toBeGreaterThanOrEqual(ticks)
    const end = await handle.getState()
    expect(end.scenarioState).toBe('Finished')
    // ... and is out at its end step.
    if (alerts.some((s) => s.entry.state === 'resolved')) expect(end.burningBuildingIds).toEqual([])
    await expect(page.locator('[data-testid=demo-badge]')).toHaveText('DEMO')
    expect(end.badge).toBe('DEMO')

    // Every named effect was in the scene at its step.
    const seen: Seen[] = await page.evaluate(() => (window as any).__seen)
    expect(seen.length).toBeGreaterThan(0)
    expect(seen.every((s) => s.badge === 'DEMO')).toBe(true)
    const missing: string[] = []
    for (const step of doc.steps) {
      for (const check of expected(step)) {
        if (!seen.some((s) => s.tick >= (check.after ?? 0) - 1 && check.seen(s.forms, s))) missing.push(`${id}: ${check.name}`)
      }
    }
    expect(missing).toEqual([])
    // The effects a later step ends are gone at the end step.
    const f = end.forms
    if (doc.steps.some((s) => s.stream === 'ingest.jobs.list' && s.entry.state === 'finished')) expect(f.trains).toEqual({})
    if (doc.steps.some((s) => s.stream === 'events.list' && s.entry.kind === 'sandbox' && s.entry.state === 'finished')) expect(f.track.vehicles).toEqual({})
    if (alerts.some((s) => s.entry.state === 'resolved')) expect(Object.values<any>(f.fireTrucks).filter((t) => t.stage === 'out')).toEqual([])
  }
})
