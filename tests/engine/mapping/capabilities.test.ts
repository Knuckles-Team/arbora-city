/**
 * @file capabilities.test.ts
 * @description CITY-MAPPING-R002: each ecosystem capability has one city form. A stub source yields the driver payload of
 * a row and its next state through `applyEvent` (the call the simulation worker makes) and the tick clock
 * (`advanceEffects`, which the city run calls once per tick); the scene state shows the form the row states, and a
 * later payload removes it.
 */
// spec: CITY-MAPPING-R002
import { beforeEach, describe, expect, it } from 'vitest'
import { alertLevel, alertText, stepAlertLevel } from '../../../src/engine/control/alertLevel'
import { advanceEffects, applyEvent, resetEffects, sceneEffects, type SourceEvent } from '../../../src/engine/core/effects'
import { connectorForm } from '../../../src/engine/forms/sceneForms'
import { createWeather, IllegalWeatherTransition, stepWeather, transitionWeather, weatherPath } from '../../../src/engine/render/weather'

const SEC = 20
let seq = 0
let now = 0

/** One entry of a stream at `tick`, its subject resolved to `server`. */
const send = (stream: string, kind: string, state: string | null, attrs: Record<string, unknown> = {}, server: string | null = null, tick = now): void => {
  now = Math.max(now, tick)
  const event: SourceEvent = { seq: ++seq, at: tick * 50, tick, stream, kind, state, subject: server ? { role: `role-${server}`, server } : null, attrs, provenance: 'demo' }
  applyEvent(event)
}
const ev = (kind: string, state: string | null, attrs: Record<string, unknown> = {}, server: string | null = null, tick = now): void => send('events.list', kind, state, attrs, server, tick)
/** Move the tick clock forward `ticks`, one city tick at a time as the city run does. */
const run = (ticks: number): void => {
  for (let i = 0; i < ticks; i++) advanceEffects(++now)
}
const forms = () => sceneEffects.forms

beforeEach(() => {
  resetEffects()
  seq = 0
  now = 0
})

describe('the capability forms', () => {
  // spec: CITY-MAPPING-R002.1
  it('connector_buildings', () => {
    expect(connectorForm({ toolCount: 1, packStatus: 'served', online: true })).toEqual({ storeys: 1, scaffolding: false, windowsDark: false })
    expect(connectorForm({ toolCount: 9, packStatus: 'served', online: true }).storeys).toBe(3)
    expect(connectorForm({ toolCount: 400, packStatus: 'served', online: true }).storeys).toBe(12)
    expect(connectorForm({ toolCount: 4, packStatus: 'registered_unpublished', online: true }).scaffolding).toBe(true)
    expect(connectorForm({ toolCount: 4, packStatus: 'served', online: false }).windowsDark).toBe(true)
  })

  // spec: CITY-MAPPING-R002.2
  it('fleet_health_power', () => {
    send('fleet.status', 'fleet.status', 'open', { restarts: 0 }, 'a')
    expect(forms().power.a).toMatchObject({ beacon: 'red', lightsOff: true, flickering: false })
    send('fleet.status', 'fleet.status', 'closed', { restarts: 2 }, 'a')
    expect(forms().power.a).toMatchObject({ beacon: null, lightsOff: false, flickering: true })
    run(10 * SEC - 1)
    expect(forms().power.a.flickering).toBe(true)
    run(1)
    expect(forms().power.a.flickering).toBe(false)
  })

  // spec: CITY-MAPPING-R002.3
  it('ingest_cargo_rail', () => {
    send('ingest.sources.list', 'ingest.sources.list', null, { id: 'src-1' }, 'rec')
    send('ingest.jobs.list', 'ingest.jobs.list', 'running', { id: 'j1', source: 'src-1', batches: 30 }, 'rec')
    expect(forms().depots['src-1']).toEqual({ server: 'rec', derailed: false })
    expect(forms().trains.j1).toEqual({ server: 'rec', depot: 'src-1', wagons: 12 })
    send('ingest.drift.list', 'ingest.drift.list', 'drifting', { source: 'src-1' }, 'rec')
    expect(forms().depots['src-1'].derailed).toBe(true)
    send('ingest.drift.list', 'ingest.drift.list', 'cleared', { source: 'src-1' }, 'rec')
    expect(forms().depots['src-1'].derailed).toBe(false)
    send('ingest.jobs.list', 'ingest.jobs.list', 'finished', { id: 'j1', batches: 30 }, 'rec')
    expect(forms().trains).toEqual({})
  })

  // spec: CITY-MAPPING-R002.4
  it('runs_bus_routes', () => {
    send('runs.events', 'runs.events', 'start', { run: 'r1', agents: ['x', 'y'] }, 'shop')
    send('runs.events', 'runs.events', 'step', { run: 'r1', node: 'plan' })
    send('runs.events', 'runs.events', 'step', { run: 'r1', node: 'fetch' })
    expect(forms().buses.r1).toMatchObject({ server: 'shop', stops: ['plan', 'fetch'], at: 1, riders: 2, retireAt: null })
    send('runs.events', 'runs.events', 'finish', { run: 'r1' })
    run(30 * SEC - 1)
    expect(forms().buses.r1).toBeDefined()
    run(1)
    expect(forms().buses.r1).toBeUndefined()
  })

  // spec: CITY-MAPPING-R002.5
  it('tool_call_vans', () => {
    send('fleet.city.activity', 'fleet.city.activity', 'ok', { tool: 'search', duration_ms: 100 }, 'rec')
    send('fleet.city.activity', 'fleet.city.activity', 'refused', { tool: 'w', duration_ms: 5000 }, 'rec')
    send('fleet.city.activity', 'fleet.city.activity', 'error', { tool: 'x', duration_ms: 90000 }, 'rec')
    expect(forms().vans.map((v) => v.colour)).toEqual(['green', 'amber', 'red'])
    // The trip is clamped to 2 to 20 s of the call's duration.
    expect(forms().vans.map((v) => v.untilTick)).toEqual([2 * SEC, 5 * SEC, 20 * SEC])
    run(2 * SEC)
    expect(forms().vans).toHaveLength(2)
    run(18 * SEC)
    expect(forms().vans).toHaveLength(0)
  })

  // spec: CITY-MAPPING-R002.6
  it('admission_toll_plaza', () => {
    ev('admission', 'rate_limited', { queue_depth: 3 })
    ev('admission', 'rate_limited', { queue_depth: 4 })
    expect(forms().toll).toMatchObject({ held: 2, queue: 4, through: 0 })
    ev('admission', 'admitted', { queue_depth: 3 })
    expect(forms().toll).toMatchObject({ through: 1, held: 1 })
    ev('admission', 'refused', { refusal: 'NO_SCOPE', queue_depth: 3 })
    expect(forms().toll.placards).toEqual(['NO_SCOPE'])
  })

  // spec: CITY-MAPPING-R002.7
  it('rate_limit_congestion', () => {
    ev('admission', 'admitted', { queue_depth: 99 })
    expect(forms().toll.queue).toBe(40)
    // 1 car per 2 events per minute, over the last 60 s.
    for (let i = 0; i < 20; i++) ev('admission', 'admitted', { queue_depth: 1 })
    expect(forms().toll.trafficVolume).toBe(10)
    run(61 * SEC)
    expect(forms().toll.trafficVolume).toBe(0)
    for (let i = 0; i < 1000; i++) ev('admission', 'admitted', {})
    expect(forms().toll.trafficVolume).toBe(400)
  })

  // spec: CITY-MAPPING-R002.8
  it('release_gate_drawbridge', () => {
    for (const [state, expected] of [
      ['pending', { raised: true, light: 'none' }],
      ['running', { raised: true, light: 'none' }],
      ['passed', { raised: false, light: 'none' }],
      ['failed', { raised: true, light: 'red' }],
      ['waived', { raised: false, light: 'amber' }],
    ] as const) {
      ev('release_gate', state, { components: [] })
      expect(forms().bridge).toEqual(expected)
    }
  })

  // spec: CITY-MAPPING-R002.9
  it('ci_gate_booths', () => {
    ev('ci_gate', 'running', { gate: 'lint' })
    ev('ci_gate', 'success', { gate: 'unit' })
    ev('ci_gate', 'failure', { gate: 'browser' })
    expect(Object.fromEntries(Object.entries(forms().booths).map(([k, v]) => [k, v.colour]))).toEqual({ lint: 'amber', unit: 'green', browser: 'red' })
    for (let i = 0; i < 30; i++) ev('ci_gate', 'success', { gate: `g${i}` }, null, ++now)
    expect(Object.keys(forms().booths)).toHaveLength(16)
    run(24 * 3600 * SEC + 1)
    ev('ci_gate', 'success', { gate: 'fresh' })
    expect(Object.keys(forms().booths)).toEqual(['fresh'])
  })

  // spec: CITY-MAPPING-R002.10
  it('alerts_fires', () => {
    ev('alert', 'firing', { severity: 'info', rule: 'r' }, 'a')
    ev('alert', 'firing', { severity: 'warning', rule: 'r' }, 'b')
    ev('alert', 'firing', { severity: 'critical', rule: 'r' }, 'c')
    expect([...sceneEffects.fires]).toEqual([['a', 'smoke'], ['b', 'small'], ['c', 'large']])
    expect(forms().fireTrucks.b.stage).toBe('out')
    ev('alert', 'resolved', { rule: 'r' }, 'b')
    expect(sceneEffects.fires.has('b')).toBe(false)
    expect(forms().fireTrucks.b.stage).toBe('returning')
    run(5 * SEC)
    expect(forms().fireTrucks.b).toBeUndefined()
  })

  // spec: CITY-MAPPING-R002.11
  it('security_police', () => {
    ev('security_audit', 'x', { verdict: 'deny', action: 'login', principal: 'p1' }, 'a')
    ev('security_audit', 'x', { verdict: 'warn', action: 'login', principal: 'p1' }, 'b')
    expect(forms().police.map((p) => [p.server, p.lights])).toEqual([['a', true], ['b', false]])
    run(5 * SEC)
    expect(forms().police.map((p) => p.server)).toEqual(['a'])
    run(25 * SEC)
    expect(forms().police).toEqual([])
  })

  // spec: CITY-MAPPING-R002.12
  it('remediation_ambulance', () => {
    const cross = (state: string): unknown => {
      ev('remediation', state, {}, 'a')
      return forms().ambulances.a
    }
    expect(cross('proposed')).toEqual({ stage: 'parked', doorsOpen: true, cross: 'none' })
    expect(cross('approved')).toMatchObject({ stage: 'driving' })
    expect(cross('applied')).toEqual({ stage: 'returned', doorsOpen: false, cross: 'green' })
    expect(cross('rejected')).toMatchObject({ cross: 'grey' })
    expect(cross('failed')).toMatchObject({ cross: 'grey' })
  })

  // spec: CITY-MAPPING-R002.13
  it('evolution_planning_office', () => {
    send('evolution.proposals.list', 'evolution.proposals.list', 'proposed', { id: 'p1' })
    send('evolution.proposals.list', 'evolution.proposals.list', 'proposed', { id: 'p2' })
    ev('evolution_proposal', 'published', { proposal: 'p1' }, 'target')
    expect(forms().cranes.target).toBe('working')
    ev('evolution_proposal', 'champion', { proposal: 'p1' }, 'target')
    expect(forms().cranes.target).toBe('complete')
    ev('evolution_proposal', 'retired', { proposal: 'p1' })
    expect(forms().blueprints.p1).toBeUndefined()
    ev('evolution_proposal', 'retired', { proposal: 'p2', decision: 'veto' })
    expect(forms().blueprints.p2.torn).toBe(true)
    run(30 * SEC)
    expect(forms().blueprints.p2).toBeUndefined()
  })

  // spec: CITY-MAPPING-R002.14
  it('a2a_airport', () => {
    send('a2a.peer.list', 'a2a.peer.list', null, { id: 'peer-1' })
    ev('a2a_handoff', 'sent', { peer: 'peer-1', direction: 'out' })
    ev('a2a_handoff', 'received', { peer: 'peer-1', direction: 'in' })
    ev('a2a_handoff', 'rejected', { peer: 'peer-1', direction: 'out' })
    expect(forms().airport.gates).toEqual(['peer-1'])
    expect(forms().airport.flights.map((f) => [f.direction, f.turnedBack])).toEqual([['departure', false], ['arrival', false], ['departure', true]])
  })

  // spec: CITY-MAPPING-R002.15
  it('sandbox_test_track', () => {
    ev('sandbox', 'started', { run: 'r1' })
    expect(forms().track.vehicles).toEqual({ r1: true })
    ev('sandbox', 'finished', { run: 'r1', outcome: 'error' })
    expect(forms().track.vehicles).toEqual({})
    expect(forms().track.finished).toEqual([{ run: 'r1', colour: 'red' }])
    send('fleet.city.activity', 'fleet.city.activity', 'ok', { tool: 't', duration_ms: 3000, sandboxed: true }, 'a')
    expect(forms().vans[0].inFence).toBe(true)
  })

  // spec: CITY-MAPPING-R002.16
  it('skills_school', () => {
    send('fleet.resources.list', 'fleet.resources.list', null, { id: 'skill-a', kind: 'skill' })
    send('fleet.prompts.list', 'fleet.prompts.list', null, { id: 'prompt-a' })
    send('fleet.city.activity', 'fleet.city.activity', 'ok', { tool: 't', duration_ms: 4000, skill: 'skill-a' }, 'a')
    expect(forms().school.classrooms).toEqual(['skill-a'])
    expect(forms().school.boards).toEqual(['prompt-a'])
    expect(forms().school.students).toEqual([{ skill: 'skill-a', untilTick: 4 * SEC }])
    run(4 * SEC)
    expect(forms().school.students).toEqual([])
  })

  const machine = (extra: Record<string, unknown>, lifecycle = 'active'): void =>
    send('inventory.machines.list', 'inventory.machines.list', lifecycle, { id: 'm1', parts: [{ kind: 'bmc' }], observations: { disk_used_fraction: 0.5 }, ...extra })

  // spec: CITY-MAPPING-R002.17
  it('machines_power_plants', () => {
    machine({ parts: [{ kind: 'accelerator' }, { kind: 'bmc' }] })
    expect(forms().machines.m1).toMatchObject({ kind: 'data-centre', form: 'lit', greyBeacon: false })
    machine({})
    expect(forms().machines.m1.kind).toBe('power-plant')
    machine({ parts: [{ kind: 'disk' }] })
    expect(forms().machines.m1.kind).toBe('server-hall')
    for (const [lifecycle, form] of [['commissioned', 'scaffolding'], ['draining', 'flickering'], ['maintenance', 'lit-crane'], ['retired', 'dark'], ['decommissioned', 'dark']] as const) {
      machine({}, lifecycle)
      expect(forms().machines.m1.form).toBe(form)
    }
    // No observation: grey. A newest observation older than 10 minutes: grey.
    machine({ observations: {} })
    expect(forms().machines.m1.greyBeacon).toBe(true)
    machine({})
    expect(forms().machines.m1.greyBeacon).toBe(false)
    run(10 * 60 * SEC + 1)
    expect(forms().machines.m1.greyBeacon).toBe(true)
  })

  // spec: CITY-MAPPING-R002.18
  it('disk_landfill', () => {
    for (const [fraction, height, smoking] of [[0.79, 0, false], [0.8, 0, false], [0.9, 6, false], [0.95, 9, true], [1.0, 12, true]] as const) {
      machine({ observations: { disk_used_fraction: fraction } })
      expect(forms().machines.m1.landfillM).toBeCloseTo(height)
      expect(forms().machines.m1.smoking).toBe(smoking)
    }
  })

  // spec: CITY-MAPPING-R002.19
  it('fan_cooling_towers', () => {
    machine({ observations: { fan_rpm: [600, 3000, 9000, 1, 1, 1, 1, 1] } })
    // One tower per fan to 6; turns per second is rpm over 600, capped at 10.
    expect(forms().machines.m1.towers).toHaveLength(6)
    expect(forms().machines.m1.towers.slice(0, 3)).toEqual([1, 5, 10])
  })

  // spec: CITY-MAPPING-R002.20
  it('tunnels_subway', () => {
    machine({ observations: { tunnel: 'up' } })
    expect(forms().tunnels.m1.kind).toBe('subway')
    machine({ observations: { tunnel: 'down' } })
    expect(forms().tunnels.m1).toBeUndefined()
    send('fleet.city.chunk', 'fleet.city.chunk', null, {
      facts: [
        { class: 'core:Tunnel', id: 't1', state: 'open', target: 'm2', via: 'jump', chunks: 5 },
        { class: 'core:Tunnel', id: 't2', state: 'open', target: 'm3', chunks: 1 },
      ],
    })
    expect(forms().tunnels.t1).toEqual({ target: 'm2', via: 'jump', kind: 'subway' })
    expect(forms().tunnels.t2.kind).toBe('road')
  })

  // spec: CITY-MAPPING-R002.21
  it('work_construction_sites', () => {
    send('work.items.list', 'work.items.list', 'open', { id: 'w1' })
    expect(forms().sites.w1).toMatchObject({ crew: false, complete: false })
    send('work.items.list', 'work.items.list', 'claimed', { id: 'w1' })
    expect(forms().sites.w1.crew).toBe(true)
    send('work.items.list', 'work.items.list', 'done', { id: 'w1' })
    expect(forms().sites.w1.complete).toBe(true)
    run(60 * SEC)
    expect(forms().sites.w1).toBeUndefined()
  })

  // spec: CITY-MAPPING-R002.22
  it('queries_library', () => {
    ev('query', 'ok', { language: 'nl', duration_ms: 100 })
    ev('query', 'ok', { language: 'uql', duration_ms: 99999 })
    ev('query', 'refused', { language: 'nl', duration_ms: 5000 })
    expect(forms().library.map((v) => [v.bubble, v.turnedBack, v.untilTick])).toEqual([['speech', false, 1 * SEC], ['card', false, 30 * SEC], ['speech', true, 1 * SEC]])
  })

  // spec: CITY-MAPPING-R002.23
  it('decisions_courthouse', () => {
    for (let i = 0; i < 15; i++) ev('decision', 'decided', { verdict: `v${i}` })
    ev('decision', 'abstained', {})
    expect(forms().courthouse.bells).toBe(16)
    expect(forms().courthouse.cards).toHaveLength(12)
    expect(forms().courthouse.cards.at(-1)).toBe('blank')
    expect(forms().courthouse.cards[0]).toBe('v4')
  })

  // spec: CITY-MAPPING-R002.24
  it('agents_citizens', () => {
    send('agents.tasks.list', 'agents.tasks.list', 'running', { agent: 'agent-7' })
    send('agents.tasks.list', 'agents.tasks.list', 'running', { agent: 'agent-7' })
    send('fleet.city.presence', 'fleet.city.presence', 'walking', { id: 'visitor-1', x: 10, y: 4, heading: 90 })
    expect(forms().citizens).toEqual(['agent-7'])
    expect(forms().visitors['visitor-1']).toEqual({ x: 10, z: 4, heading: 90, state: 'walking' })
  })

  // spec: CITY-MAPPING-R002.25
  it('vault_treasury', () => {
    send('fleet.city.chunk', 'fleet.city.chunk', null, { facts: Array.from({ length: 34 }, () => ({ class: 'core:Credential' })) })
    expect(forms().treasury.stacks).toBe(3)
    send('fleet.city.chunk', 'fleet.city.chunk', null, { facts: Array.from({ length: 900 }, () => ({ class: 'core:Credential' })) })
    expect(forms().treasury.stacks).toBe(50)
    ev('security_audit', null, { action: 'secret_read', verdict: 'warn', principal: 'p' }, 'reader')
    expect(forms().armouredVans).toEqual([{ id: seq, to: 'reader', untilTick: now + 10 * SEC }])
  })

  // spec: CITY-MAPPING-R002.26
  it('forced_analogies_are_scenery', () => {
    // No stream moves scenery: every driver of the forms above leaves the scenery list untouched, and the digest of an
    // empty scene does not depend on data. Weather is the one exception (R002.31) and is tested there.
    const before = JSON.stringify(forms())
    send('some.unmapped.stream', 'whatever', 'x', { id: 'y' }, 'a')
    expect(JSON.stringify({ ...forms(), now: 0 })).toBe(JSON.stringify({ ...JSON.parse(before), now: 0 }))
  })

  // spec: CITY-MAPPING-R002.27
  it('release_festival', () => {
    const pass = (components: string[]): void => ev('release_gate', 'passed', { components })
    for (const s of ['pending', 'running', 'failed', 'waived']) ev('release_gate', s, { components: ['a'] })
    expect(forms().festivals.active).toHaveLength(0)
    pass(Array.from({ length: 20 }, (_, i) => `c${i}`))
    expect(forms().festivals.active[0].bunting).toBe(12)
    // A replayed event id starts no second festival.
    const first = seq
    applyEvent({ seq: first, at: 0, tick: now, stream: 'events.list', kind: 'release_gate', state: 'passed', subject: null, attrs: { components: ['a'] }, provenance: 'demo' })
    expect(forms().festivals.active).toHaveLength(1)
    // 3 together, 8 queued, the ninth dropped.
    for (let i = 0; i < 11; i++) pass(['a'])
    expect(forms().festivals.active).toHaveLength(3)
    expect(forms().festivals.queue).toHaveLength(8)
    expect(forms().festivals.dropped).toBe(1)
    // One burst every 10 s; at 120 s the three end and the queue starts three more.
    run(10 * SEC)
    expect(forms().festivals.active[0].bursts).toBe(1)
    run(110 * SEC)
    expect(forms().festivals.active).toHaveLength(3)
    expect(forms().festivals.queue).toHaveLength(5)
  })

  // spec: CITY-MAPPING-R002.28
  it('incident_disaster', () => {
    const open = (id: string, severity: string): void => ev('incident', 'open', { incident_id: id, severity }, 'a')
    open('low', 'low')
    open('med', 'medium')
    open('high', 'high')
    open('crit', 'critical')
    expect(forms().disasters.low.dustUntil).toBe(now + 5 * SEC)
    expect(forms().disasters.med).toMatchObject({ floodM: 0.5, cracks: false })
    expect(forms().disasters.high).toMatchObject({ cracks: true, flickerUntil: now + 30 * SEC, floodM: 0 })
    expect(forms().disasters.crit).toMatchObject({ cracks: true, floodM: 1.5, rescueCrew: true })
    run(5 * SEC)
    expect(forms().disasters.low.dustUntil).toBe(0)
    run(55 * SEC)
    expect(forms().disasters.med.floodM).toBe(0)
    ev('incident', 'resolved', { incident_id: 'crit' }, 'a')
    run(30 * SEC - 1)
    expect(forms().disasters.crit).toBeDefined()
    run(1)
    expect(forms().disasters.crit).toBeUndefined()
  })

  // spec: CITY-MAPPING-R002.29
  it('intrusion_pirates', () => {
    const deny = (principal: string, server: string, at: number): void => ev('security_audit', 'x', { verdict: 'deny', principal, action: 'login' }, server, at)
    deny('p1', 'a', 0)
    deny('p1', 'b', 10 * SEC)
    expect(forms().pirates).toEqual([])
    deny('p1', 'c', 20 * SEC)
    expect(forms().pirates).toEqual([{ principal: 'p1', boats: 1, target: 'c', endTick: 20 * SEC + 120 * SEC }])
    // A second principal with one deny is a police stop and no raid; the police car is still sent by each event.
    deny('p2', 'z', 21 * SEC)
    expect(forms().pirates.map((p) => p.principal)).toEqual(['p1'])
    expect(forms().police.length).toBe(4)
    for (let i = 0; i < 7; i++) deny('p1', 'd', 22 * SEC)
    expect(forms().pirates[0].boats).toBe(3)
    for (let i = 0; i < 30; i++) deny('p1', 'd', 23 * SEC)
    expect(forms().pirates[0].boats).toBe(5)
    run(120 * SEC)
    expect(forms().pirates).toEqual([])
  })

  // spec: CITY-MAPPING-R002.30
  it('news_ticker_event_stream', () => {
    for (let i = 0; i < 60; i++) ev('admission', 'admitted', { queue_depth: 1, secret_note: 'hunter2' }, 'a', 0)
    const t = forms().ticker
    // 4 lines in the second, the rest collapsed into one line.
    expect(t.lines.filter((l) => !l.text.startsWith('+'))).toHaveLength(4)
    expect(t.lines[0].text).toBe('+56 more')
    ev('mystery_kind', 'x', { password: 'p' }, 'a', 2 * SEC)
    expect(forms().ticker.lines[0].text).toBe('Unclassified event: mystery_kind')
    for (const line of forms().ticker.lines) {
      expect(line.text.length).toBeLessThanOrEqual(96)
      expect(line.text).not.toMatch(/hunter2|secret|password/)
    }
    // Newest first, the last 50 only.
    for (let s = 3; s < 80; s++) ev('decision', 'decided', {}, 'a', s * SEC)
    expect(forms().ticker.lines).toHaveLength(50)
    expect(forms().ticker.lines[0].subject).toBe('a')
  })

  // spec: CITY-MAPPING-R002.31
  it('weather_follows_alert_level', () => {
    const levelOf = (): number => forms().alert.level
    const alert = (severity: string, state: string, rule: string): void => ev('alert', state, { severity, rule }, 'a')
    // The machine of `SimState` steps once per tick at the city's game second, with the target the forms ask for.
    let sim = createWeather(42)
    let gameS = 0
    const tick = (): void => {
      run(1)
      gameS += 7.2
      sim = stepWeather(sim, gameS, forms().weather.target)
    }
    const runFor = (ticks: number): void => {
      for (let i = 0; i < ticks; i++) tick()
    }
    // Levels 0 and 1 leave the seeded schedule untouched.
    expect(forms().weather.target).toBeNull()
    ev('security_audit', 'x', { verdict: 'warn', principal: 'p', action: 'login' }, 'a')
    expect(levelOf()).toBe(1)
    expect(forms().weather.target).toBeNull()
    // Level 2 targets Overcast; level 4 targets Rain, requested one legal edge at a time.
    ev('security_audit', 'x', { verdict: 'deny', principal: 'p', action: 'login' }, 'a')
    expect(levelOf()).toBe(2)
    expect(forms().weather.target).toBe('Overcast')
    alert('critical', 'firing', 'r1')
    alert('critical', 'firing', 'r2')
    expect(levelOf()).toBe(4)
    expect(forms().weather.target).toBe('Rain')
    runFor(1)
    expect(sim.state).toBe('Overcast')
    // Each step blends over 30 game seconds: Rain follows once the blend is done.
    runFor(3)
    expect(sim.state).toBe('Overcast')
    runFor(2)
    expect(sim.state).toBe('Rain')
    // The target holds until the level has been 1 or lower for 5 minutes, and then the seeded schedule resumes.
    alert('critical', 'resolved', 'r1')
    alert('critical', 'resolved', 'r2')
    runFor(15 * 60 * SEC + 1)
    expect(levelOf()).toBeLessThan(4)
    expect(forms().weather.target).not.toBeNull()
    runFor(60 * 60 * SEC)
    expect(levelOf()).toBe(0)
    expect(forms().weather.target).toBeNull()
    expect(sim.held).toBe(false)
  })
})

describe('the alert level and the weather machine', () => {
  // spec: CITY-CONTROL-R003.3
  it('levels_follow_the_window_and_fall_slowly', () => {
    const minute = 60_000
    const deny = (n: number, atMs = 0) => Array.from({ length: n }, () => ({ kind: 'security_audit' as const, atMs, verdict: 'deny' }))
    const warn = (n: number, atMs = 0) => Array.from({ length: n }, () => ({ kind: 'security_audit' as const, atMs, verdict: 'warn' }))
    const firing = (severity: string, n: number) => Array.from({ length: n }, (_, i) => ({ kind: 'alert' as const, atMs: 0, state: 'firing', severity, key: `${severity}${i}` }))
    expect(alertLevel([], 0)).toBe(0)
    expect(alertLevel(warn(1), 0)).toBe(1)
    expect(alertLevel(firing('warning', 1), 0)).toBe(1)
    expect(alertLevel(warn(3), 0)).toBe(2)
    expect(alertLevel(deny(1), 0)).toBe(2)
    expect(alertLevel(deny(3), 0)).toBe(3)
    expect(alertLevel(firing('critical', 1), 0)).toBe(3)
    expect(alertLevel(firing('critical', 2), 0)).toBe(4)
    expect(alertLevel(deny(10), 0)).toBe(4)
    // The window is 15 minutes.
    expect(alertLevel(deny(10), 15 * minute)).toBe(4)
    expect(alertLevel(deny(10), 15 * minute + 1)).toBe(0)
    // A fall steps down one level per 5 minutes.
    let shown = { level: 4, changedAtMs: 0 }
    shown = stepAlertLevel(shown, 0, 4 * minute)
    expect(shown.level).toBe(4)
    shown = stepAlertLevel(shown, 0, 5 * minute)
    expect(shown.level).toBe(3)
    shown = stepAlertLevel(shown, 0, 9 * minute)
    expect(shown.level).toBe(3)
    shown = stepAlertLevel(shown, 0, 10 * minute)
    expect(shown.level).toBe(2)
    expect(alertText(3)).toBe('3 High |||')
  })

  // spec: CITY-RENDER-R002.3
  it('legal_edges_and_the_path_to_a_target', () => {
    expect(weatherPath('Clear', 'Rain')).toEqual(['Overcast', 'Rain'])
    expect(weatherPath('Fog', 'Rain')).toEqual(['Overcast', 'Rain'])
    expect(weatherPath('Rain', 'Clear')).toEqual(['Overcast', 'Clear'])
    expect(weatherPath('Rain', 'Rain')).toEqual([])
    expect(transitionWeather('Clear', 'Fog')).toBe('Fog')
    expect(() => transitionWeather('Clear', 'Rain')).toThrow(IllegalWeatherTransition)
    expect(() => transitionWeather('Rain', 'Fog')).toThrow(IllegalWeatherTransition)
  })
})
