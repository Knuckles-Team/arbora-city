/**
 * @file sceneForms.ts
 * @description The city form of each ecosystem capability (CITY-MAPPING-R002.2 to R002.31) as plain scene data. A source
 * event moves the state of its form; `advanceForms` expires what has a duration. The state is plain data in tick units
 * (20 ticks per second of simulation time), so the simulation worker, a replay and the digest all see the same scene,
 * and the main thread mirrors it from the `world` message. A renderer reads it; nothing here decides anything.
 */
// spec: CITY-MAPPING-R002.2, CITY-MAPPING-R002.3, CITY-MAPPING-R002.4, CITY-MAPPING-R002.5, CITY-MAPPING-R002.6, CITY-MAPPING-R002.7, CITY-MAPPING-R002.8, CITY-MAPPING-R002.9, CITY-MAPPING-R002.11, CITY-MAPPING-R002.12, CITY-MAPPING-R002.13, CITY-MAPPING-R002.14, CITY-MAPPING-R002.15, CITY-MAPPING-R002.16, CITY-MAPPING-R002.17, CITY-MAPPING-R002.18, CITY-MAPPING-R002.19, CITY-MAPPING-R002.20, CITY-MAPPING-R002.21, CITY-MAPPING-R002.22, CITY-MAPPING-R002.23, CITY-MAPPING-R002.24, CITY-MAPPING-R002.25, CITY-MAPPING-R002.27, CITY-MAPPING-R002.28, CITY-MAPPING-R002.29, CITY-MAPPING-R002.30, CITY-MAPPING-R002.31
import { alertLevel, stepAlertLevel, type AlertInput } from '../control/alertLevel'
import { transitionWeather, weatherPath, type WeatherState } from '../render/weather'
import type { SourceEvent } from '../core/effects'

const TICK_MS = 50
/** Ticks in `ms` milliseconds of simulation time. */
const T = (ms: number): number => Math.round(ms / TICK_MS)
const SEC = T(1000)
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v))
const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback)
const num = (v: unknown, fallback = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : fallback)

export type VanColour = 'green' | 'amber' | 'red'
const OUTCOME_COLOUR: Readonly<Record<string, VanColour>> = { ok: 'green', refused: 'amber', error: 'red' }

export interface Van { id: number; server: string | null; tool: string; colour: VanColour; untilTick: number; inFence: boolean; skill: string | null }
export interface Festival { id: number; bunting: number; startTick: number; endTick: number; bursts: number }
export interface Disaster { severity: string; dustUntil: number; floodM: number; floodUntil: number; cracks: boolean; flickerUntil: number; rescueCrew: boolean; clearAt: number }
export interface MachineForm {
  kind: 'data-centre' | 'power-plant' | 'server-hall'
  form: 'scaffolding' | 'lit' | 'flickering' | 'lit-crane' | 'dark'
  greyBeacon: boolean
  observedAtMs: number | null
  landfillM: number
  smoking: boolean
  towers: number[]
}

/** Everything the forms hold. Keys are ids or servers; arrays are in arrival order. */
export interface SceneForms {
  now: number
  power: Record<string, { beacon: 'red' | null; lightsOff: boolean; flickerUntil: number; flickering: boolean }>
  depots: Record<string, { server: string; derailed: boolean }>
  trains: Record<string, { server: string; depot: string; wagons: number }>
  buses: Record<string, { server: string | null; stops: string[]; at: number; riders: number; retireAt: number | null }>
  vans: Van[]
  school: { classrooms: string[]; boards: string[]; students: { skill: string; untilTick: number }[] }
  toll: { through: number; placards: string[]; held: number; queue: number; trafficVolume: number }
  rate: number[]
  bridge: { raised: boolean; light: 'none' | 'red' | 'amber' }
  booths: Record<string, { colour: VanColour; lastTick: number }>
  fireTrucks: Record<string, { stage: 'out' | 'returning'; untilTick: number }>
  police: { id: number; server: string | null; lights: boolean; untilTick: number }[]
  armouredVans: { id: number; to: string | null; untilTick: number }[]
  ambulances: Record<string, { stage: 'parked' | 'driving' | 'returned'; doorsOpen: boolean; cross: 'none' | 'green' | 'grey' }>
  blueprints: Record<string, { state: string; torn: boolean; removeAt: number }>
  cranes: Record<string, 'working' | 'complete'>
  airport: { gates: string[]; flights: { peer: string; direction: 'departure' | 'arrival'; turnedBack: boolean; untilTick: number }[] }
  track: { vehicles: Record<string, true>; finished: { run: string; colour: VanColour }[] }
  machines: Record<string, MachineForm>
  tunnels: Record<string, { target: string; via: string | null; kind: 'subway' | 'road' }>
  sites: Record<string, { state: string; crew: boolean; complete: boolean; clearAt: number }>
  library: { id: number; bubble: 'speech' | 'card' | null; turnedBack: boolean; untilTick: number }[]
  courthouse: { bells: number; cards: string[] }
  citizens: string[]
  visitors: Record<string, { x: number; z: number; heading: number; state: string }>
  treasury: { stacks: number }
  festivals: { active: Festival[]; queue: { id: number; bunting: number }[]; dropped: number; seen: number[] }
  disasters: Record<string, Disaster>
  pirates: { principal: string; boats: number; target: string | null; endTick: number }[]
  denies: { principal: string; tick: number; server: string | null }[]
  ticker: { lines: { text: string; subject: string | null }[]; second: number; shown: number; collapsed: number }
  security: AlertInput[]
  alert: { level: number; changedAtMs: number }
  weather: { state: WeatherState; target: WeatherState | null; path: WeatherState[]; blendUntil: number; calmSinceMs: number | null }
}

/** A fresh, empty scene. */
export function emptyForms(): SceneForms {
  return {
    now: 0,
    power: {}, depots: {}, trains: {}, buses: {}, vans: [],
    school: { classrooms: [], boards: [], students: [] },
    toll: { through: 0, placards: [], held: 0, queue: 0, trafficVolume: 0 },
    rate: [],
    bridge: { raised: false, light: 'none' },
    booths: {}, fireTrucks: {}, police: [], armouredVans: [], ambulances: {}, blueprints: {}, cranes: {},
    airport: { gates: [], flights: [] },
    track: { vehicles: {}, finished: [] },
    machines: {}, tunnels: {}, sites: {}, library: [],
    courthouse: { bells: 0, cards: [] },
    citizens: [], visitors: {}, treasury: { stacks: 0 },
    festivals: { active: [], queue: [], dropped: 0, seen: [] },
    disasters: {}, pirates: [], denies: [],
    ticker: { lines: [], second: -1, shown: 0, collapsed: 0 },
    security: [], alert: { level: 0, changedAtMs: 0 },
    weather: { state: 'Clear', target: null, path: [], blendUntil: 0, calmSinceMs: null },
  }
}

// --- R002.1: the building a connector draws ---------------------------------------------------------------------

/** What a connector building shows (R002.1): a storey per 4 tools to 12, scaffolding for an unpublished pack, dark windows off line. */
export function connectorForm(b: { toolCount: number; packStatus: string; online: boolean }): { storeys: number; scaffolding: boolean; windowsDark: boolean } {
  return { storeys: Math.min(12, Math.max(1, Math.ceil(b.toolCount / 4))), scaffolding: b.packStatus === 'registered_unpublished', windowsDark: !b.online }
}

// --- the reducers -----------------------------------------------------------------------------------------------

const server = (e: SourceEvent): string | null => e.subject?.server ?? null

const TICKER_TEMPLATES: Readonly<Record<string, readonly string[]>> = {
  admission: ['state'], release_gate: ['state', 'subject'], ci_gate: ['state', 'subject'], alert: ['state', 'severity', 'subject'],
  security_audit: ['verdict', 'subject'], remediation: ['state', 'subject'], evolution_proposal: ['state', 'subject'],
  a2a_handoff: ['state'], sandbox: ['state'], query: ['state'], decision: ['state'], incident: ['state', 'severity', 'subject'],
}

function tickerLine(e: SourceEvent): string {
  const fields = TICKER_TEMPLATES[e.kind]
  if (!fields) return `Unclassified event: ${e.kind}`.slice(0, 96)
  const parts: string[] = [e.kind]
  for (const f of fields) {
    const v = f === 'state' ? e.state : f === 'subject' ? (e.subject?.role ?? null) : f === 'verdict' || f === 'severity' ? str(e.attrs[f]) : null
    if (v) parts.push(v)
  }
  return parts.join(' ').slice(0, 96)
}

function startFestival(f: SceneForms, id: number, bunting: number, tick: number): void {
  f.festivals.active.push({ id, bunting, startTick: tick, endTick: tick + 120 * SEC, bursts: 0 })
}

function addDeny(f: SceneForms, e: SourceEvent): void {
  const principal = str(e.attrs.principal, 'unknown')
  f.denies.push({ principal, tick: e.tick, server: server(e) })
  f.denies = f.denies.filter((d) => e.tick - d.tick <= 60 * SEC)
  const mine = f.denies.filter((d) => d.principal === principal)
  if (mine.length < 3) return
  const boats = Math.min(5, Math.floor(mine.length / 3))
  const raid = f.pirates.find((p) => p.principal === principal)
  const record = { principal, boats, target: server(e), endTick: e.tick + 120 * SEC }
  if (raid) Object.assign(raid, record)
  else f.pirates.push(record)
}

/** Move the forms by one source event. Unknown streams and kinds change nothing here. */
export function applyFormsEvent(f: SceneForms, e: SourceEvent): void {
  const tick = e.tick
  f.now = Math.max(f.now, tick)
  const srv = server(e)
  const state = e.state ?? ''

  if (e.stream === 'events.list') {
    f.rate.push(tick)
    f.toll.trafficVolume = trafficVolume(f)
    pushTicker(f, e)
  }

  switch (e.stream === 'events.list' ? e.kind : e.stream) {
    case 'fleet.status': {
      if (!srv) break
      const open = state === 'open'
      const restarts = num(e.attrs.restarts)
      const flickerUntil = restarts > 0 ? tick + 10 * SEC : 0
      f.power[srv] = { beacon: open ? 'red' : null, lightsOff: open, flickerUntil, flickering: flickerUntil > tick }
      break
    }
    case 'ingest.sources.list': {
      const id = str(e.attrs.id, srv ?? '')
      if (id && srv) f.depots[id] = { server: srv, derailed: f.depots[id]?.derailed ?? false }
      break
    }
    case 'ingest.jobs.list': {
      const id = str(e.attrs.id)
      if (!id || !srv) break
      if (state === 'running') {
        const depot = str(e.attrs.source, srv)
        if (!f.depots[depot]) f.depots[depot] = { server: srv, derailed: false }
        f.trains[id] = { server: srv, depot, wagons: clamp(num(e.attrs.batches, 1), 1, 12) }
      } else delete f.trains[id]
      break
    }
    case 'ingest.drift.list': {
      const depot = str(e.attrs.source, srv ?? '')
      if (f.depots[depot]) f.depots[depot].derailed = state !== 'cleared'
      break
    }
    case 'agents.tasks.list': {
      const agent = str(e.attrs.agent, str(e.attrs.id))
      if (agent && !f.citizens.includes(agent)) f.citizens.push(agent)
      break
    }
    case 'runs.execution_graph': {
      const run = str(e.attrs.run)
      const nodes = Array.isArray(e.attrs.nodes) ? e.attrs.nodes.map(String) : []
      if (f.buses[run]) f.buses[run].stops = nodes
      break
    }
    case 'runs.events': {
      const run = str(e.attrs.run)
      if (!run) break
      if (state === 'start') f.buses[run] = { server: srv, stops: [], at: 0, riders: Array.isArray(e.attrs.agents) ? e.attrs.agents.length : 0, retireAt: null }
      else if (f.buses[run] && state === 'step') {
        const bus = f.buses[run]
        const node = str(e.attrs.node)
        if (node && !bus.stops.includes(node)) bus.stops.push(node)
        bus.at = node ? bus.stops.indexOf(node) : Math.min(bus.at + 1, Math.max(0, bus.stops.length - 1))
      } else if (f.buses[run] && state === 'finish') f.buses[run].retireAt = tick + 30 * SEC
      break
    }
    case 'fleet.city.activity': {
      const sandboxed = e.attrs.sandboxed === true
      const skill = str(e.attrs.skill) || null
      const ms = clamp(num(e.attrs.duration_ms, 2000), 2000, 20000)
      f.vans.push({ id: e.seq, server: srv, tool: str(e.attrs.tool), colour: OUTCOME_COLOUR[state] ?? 'green', untilTick: tick + T(ms), inFence: sandboxed, skill })
      if (skill) f.school.students.push({ skill, untilTick: tick + T(num(e.attrs.duration_ms, 2000)) })
      break
    }
    case 'fleet.resources.list':
      if (state === 'skill' || e.attrs.kind === 'skill') addOnce(f.school.classrooms, str(e.attrs.id))
      break
    case 'fleet.prompts.list':
      addOnce(f.school.boards, str(e.attrs.id))
      break
    case 'admission': {
      if (state === 'admitted') {
        f.toll.through++
        f.toll.held = Math.max(0, f.toll.held - 1)
      } else if (state === 'refused') f.toll.placards = [...f.toll.placards, str(e.attrs.refusal, 'refused')].slice(-8)
      else if (state === 'rate_limited') f.toll.held = Math.min(40, f.toll.held + 1)
      if (typeof e.attrs.queue_depth === 'number') f.toll.queue = clamp(Math.floor(e.attrs.queue_depth), 0, 40)
      break
    }
    case 'release_gate': {
      if (state === 'pending' || state === 'running') f.bridge = { raised: true, light: 'none' }
      else if (state === 'passed') f.bridge = { raised: false, light: 'none' }
      else if (state === 'failed') f.bridge = { raised: true, light: 'red' }
      else if (state === 'waived') f.bridge = { raised: false, light: 'amber' }
      if (state === 'passed' && !f.festivals.seen.includes(e.seq)) {
        f.festivals.seen.push(e.seq)
        const bunting = clamp(Array.isArray(e.attrs.components) ? e.attrs.components.length : 0, 0, 12)
        if (f.festivals.active.length < 3) startFestival(f, e.seq, bunting, tick)
        else if (f.festivals.queue.length < 8) f.festivals.queue.push({ id: e.seq, bunting })
        else f.festivals.dropped++
      }
      break
    }
    case 'ci_gate': {
      const gate = str(e.attrs.gate)
      if (!gate) break
      f.booths[gate] = { colour: state === 'success' ? 'green' : state === 'failure' ? 'red' : 'amber', lastTick: tick }
      pruneBooths(f, tick)
      break
    }
    case 'alert': {
      if (srv) {
        if (state === 'firing') {
          f.fireTrucks[srv] = { stage: 'out', untilTick: 0 }
        } else if (state === 'resolved' && f.fireTrucks[srv]) f.fireTrucks[srv] = { stage: 'returning', untilTick: tick + 5 * SEC }
      }
      observeSecurity(f, e, { kind: 'alert', atMs: tick * TICK_MS, state, severity: str(e.attrs.severity, 'warning'), key: `${srv ?? ''}|${str(e.attrs.rule)}` })
      break
    }
    case 'security_audit': {
      const verdict = str(e.attrs.verdict)
      f.police.push({ id: e.seq, server: srv, lights: verdict === 'deny', untilTick: tick + (verdict === 'deny' ? 30 * SEC : 5 * SEC) })
      if (str(e.attrs.action) === 'secret_read') f.armouredVans.push({ id: e.seq, to: srv, untilTick: tick + 10 * SEC })
      if (verdict === 'deny') addDeny(f, e)
      observeSecurity(f, e, { kind: 'security_audit', atMs: tick * TICK_MS, verdict })
      break
    }
    case 'remediation': {
      if (!srv) break
      if (state === 'proposed') f.ambulances[srv] = { stage: 'parked', doorsOpen: true, cross: 'none' }
      else if (state === 'approved') f.ambulances[srv] = { stage: 'driving', doorsOpen: false, cross: 'none' }
      else if (state === 'applied') f.ambulances[srv] = { stage: 'returned', doorsOpen: false, cross: 'green' }
      else if (state === 'rejected' || state === 'failed') f.ambulances[srv] = { stage: 'returned', doorsOpen: false, cross: 'grey' }
      break
    }
    case 'evolution.proposals.list': {
      const id = str(e.attrs.id)
      if (id) f.blueprints[id] = { state, torn: false, removeAt: 0 }
      break
    }
    case 'evolution_proposal': {
      const id = str(e.attrs.proposal)
      if (state === 'published' && srv) f.cranes[srv] = 'working'
      else if (state === 'champion' && srv) f.cranes[srv] = 'complete'
      else if (state === 'retired' || state === 'vetoed') {
        const veto = state === 'vetoed' || e.attrs.decision === 'veto'
        if (id && f.blueprints[id]) {
          if (veto) f.blueprints[id] = { ...f.blueprints[id], torn: true, removeAt: tick + 30 * SEC }
          else delete f.blueprints[id]
        }
      } else if (id && !f.blueprints[id]) f.blueprints[id] = { state, torn: false, removeAt: 0 }
      break
    }
    case 'a2a.peer.list':
      addOnce(f.airport.gates, str(e.attrs.id))
      break
    case 'a2a_handoff': {
      const peer = str(e.attrs.peer)
      f.airport.flights.push({ peer, direction: e.attrs.direction === 'in' ? 'arrival' : 'departure', turnedBack: state === 'failed' || state === 'rejected', untilTick: tick + 10 * SEC })
      break
    }
    case 'sandbox': {
      const run = str(e.attrs.run)
      if (state === 'started') f.track.vehicles[run] = true
      else if (state === 'finished') {
        delete f.track.vehicles[run]
        f.track.finished = [...f.track.finished, { run, colour: OUTCOME_COLOUR[str(e.attrs.outcome)] ?? 'green' }].slice(-8)
      }
      break
    }
    case 'inventory.machines.list':
      applyMachine(f, e)
      break
    case 'fleet.city.chunk':
      applyChunk(f, e)
      break
    case 'work.items.list': {
      const id = str(e.attrs.id)
      if (!id) break
      f.sites[id] = { state, crew: state === 'claimed', complete: state === 'done', clearAt: state === 'done' ? tick + 60 * SEC : 0 }
      break
    }
    case 'query': {
      const ms = clamp(num(e.attrs.duration_ms, 1000), 1000, 30000)
      const language = str(e.attrs.language)
      f.library.push({ id: e.seq, bubble: language === 'nl' ? 'speech' : language === 'uql' ? 'card' : null, turnedBack: state === 'refused', untilTick: tick + T(state === 'refused' ? 1000 : ms) })
      break
    }
    case 'decision': {
      f.courthouse.bells++
      f.courthouse.cards = [...f.courthouse.cards, state === 'abstained' ? 'blank' : str(e.attrs.verdict, 'decided')].slice(-12)
      break
    }
    case 'incident': {
      const key = str(e.attrs.incident_id, srv ?? String(e.seq))
      if (state === 'open') f.disasters[key] = disaster(str(e.attrs.severity, 'low'), tick)
      else if (state === 'resolved' && f.disasters[key]) f.disasters[key].clearAt = tick + 30 * SEC
      break
    }
    case 'fleet.city.presence': {
      const id = str(e.attrs.id)
      if (id) f.visitors[id] = { x: num(e.attrs.x), z: num(e.attrs.y), heading: num(e.attrs.heading), state }
      break
    }
    default:
      break
  }
  steerWeather(f)
}

function addOnce(list: string[], id: string): void {
  if (id && !list.includes(id)) list.push(id)
}

function pruneBooths(f: SceneForms, tick: number): void {
  for (const [gate, b] of Object.entries(f.booths)) if (tick - b.lastTick > 24 * 3600 * SEC) delete f.booths[gate]
  const ordered = Object.entries(f.booths).sort((a, b) => b[1].lastTick - a[1].lastTick || (a[0] < b[0] ? -1 : 1))
  for (const [gate] of ordered.slice(16)) delete f.booths[gate]
}

function disaster(severity: string, tick: number): Disaster {
  const flood = severity === 'critical' ? 1.5 : severity === 'medium' ? 0.5 : 0
  return {
    severity,
    dustUntil: severity === 'low' ? tick + 5 * SEC : 0,
    floodM: flood,
    floodUntil: severity === 'medium' ? tick + 60 * SEC : severity === 'critical' ? Number.MAX_SAFE_INTEGER : 0,
    cracks: severity === 'high' || severity === 'critical',
    flickerUntil: severity === 'high' || severity === 'critical' ? tick + 30 * SEC : 0,
    rescueCrew: severity === 'critical',
    clearAt: 0,
  }
}

function applyMachine(f: SceneForms, e: SourceEvent): void {
  const id = str(e.attrs.id)
  if (!id) return
  const parts = Array.isArray(e.attrs.parts) ? (e.attrs.parts as { kind?: string }[]).map((p) => str(p?.kind)) : []
  const obs = (e.attrs.observations ?? null) as Record<string, unknown> | null
  const kind = parts.includes('accelerator') ? 'data-centre' : parts.includes('bmc') ? 'power-plant' : 'server-hall'
  const lifecycle = e.state ?? ''
  const form =
    lifecycle === 'commissioned' ? 'scaffolding'
    : lifecycle === 'draining' ? 'flickering'
    : lifecycle === 'maintenance' ? 'lit-crane'
    : lifecycle === 'retired' || lifecycle === 'decommissioned' ? 'dark'
    : 'lit'
  const hasObs = obs !== null && Object.keys(obs).length > 0
  const disk = hasObs ? num(obs.disk_used_fraction, -1) : -1
  const fans = hasObs && Array.isArray(obs.fan_rpm) ? (obs.fan_rpm as unknown[]).slice(0, 6).map((r) => Math.min(10, num(r) / 600)) : []
  f.machines[id] = {
    kind, form,
    greyBeacon: !hasObs,
    observedAtMs: hasObs ? num(obs.observed_at_ms, e.tick * TICK_MS) : null,
    landfillM: disk >= 0.8 ? Math.min(12, ((disk - 0.8) / 0.2) * 12) : 0,
    smoking: disk >= 0.95,
    towers: fans,
  }
  if (hasObs && (obs.tunnel === 'up' || obs.tunnel === 'down')) {
    if (obs.tunnel === 'up') f.tunnels[id] = { target: id, via: null, kind: 'subway' }
    else delete f.tunnels[id]
  }
}

/** `fleet.city.chunk` facts: open `core:Tunnel` records become lines; `core:Credential` records stack gold in the treasury. */
function applyChunk(f: SceneForms, e: SourceEvent): void {
  const facts = Array.isArray(e.attrs.facts) ? (e.attrs.facts as Record<string, unknown>[]) : []
  for (const fact of facts) {
    if (fact.class === 'core:Tunnel') {
      const id = str(fact.id)
      if (!id) continue
      if (fact.state === 'open') f.tunnels[id] = { target: str(fact.target), via: str(fact.via) || null, kind: num(fact.chunks, 2) < 2 ? 'road' : 'subway' }
      else delete f.tunnels[id]
    }
  }
  const credentials = facts.filter((x) => x.class === 'core:Credential').length
  if (credentials > 0 || e.attrs.credential_count !== undefined) f.treasury.stacks = Math.min(50, Math.floor((credentials || num(e.attrs.credential_count)) / 10))
}

function trafficVolume(f: SceneForms): number {
  return Math.min(400, Math.floor(f.rate.length / 2))
}

function pushTicker(f: SceneForms, e: SourceEvent): void {
  const t = f.ticker
  const second = Math.floor(e.tick / SEC)
  if (second !== t.second) {
    t.second = second
    t.shown = 0
    t.collapsed = 0
    if (t.lines[0]?.text.startsWith('+')) t.lines.shift()
  }
  if (t.shown < 4) {
    t.shown++
    t.lines.unshift({ text: tickerLine(e), subject: e.subject?.server ?? null })
  } else {
    t.collapsed++
    if (t.collapsed > 1 && t.lines[0]?.text.startsWith('+')) t.lines.shift()
    t.lines.unshift({ text: `+${t.collapsed} more`, subject: null })
  }
  t.lines = t.lines.slice(0, 50)
}

function observeSecurity(f: SceneForms, _e: SourceEvent, input: AlertInput): void {
  f.security.push(input)
  refreshAlert(f)
}

function refreshAlert(f: SceneForms): void {
  const nowMs = f.now * TICK_MS
  f.security = f.security.filter((s) => nowMs - s.atMs <= 15 * 60_000 + 1)
  f.alert = stepAlertLevel(f.alert, alertLevel(f.security, nowMs), nowMs)
}

/** The weather the alert level requests (R002.31): level 2 Overcast, 3 and 4 Rain, levels 0 and 1 leave the seeded schedule. */
function steerWeather(f: SceneForms): void {
  const w = f.weather
  const level = f.alert.level
  const nowMs = f.now * TICK_MS
  if (level >= 2) {
    w.target = level === 2 ? 'Overcast' : 'Rain'
    w.calmSinceMs = null
  } else if (w.target) {
    if (w.calmSinceMs === null) w.calmSinceMs = nowMs
    else if (nowMs - w.calmSinceMs >= 5 * 60_000) {
      w.target = null
      w.calmSinceMs = null
    }
  }
  w.path = w.target ? weatherPath(w.state, w.target) : []
}

/** Advance the forms to `tick`: expire what has a duration, start queued festivals, step the weather and the alert level. */
export function advanceForms(f: SceneForms, tick: number): void {
  f.now = tick
  for (const p of Object.values(f.power)) p.flickering = p.flickerUntil > tick
  f.vans = f.vans.filter((v) => v.untilTick > tick)
  f.school.students = f.school.students.filter((s) => s.untilTick > tick)
  f.rate = f.rate.filter((t) => tick - t <= 60 * SEC)
  f.toll.trafficVolume = trafficVolume(f)
  for (const [run, b] of Object.entries(f.buses)) if (b.retireAt !== null && tick >= b.retireAt) delete f.buses[run]
  for (const [s, t] of Object.entries(f.fireTrucks)) if (t.stage === 'returning' && tick >= t.untilTick) delete f.fireTrucks[s]
  f.police = f.police.filter((p) => p.untilTick > tick)
  f.armouredVans = f.armouredVans.filter((v) => v.untilTick > tick)
  f.airport.flights = f.airport.flights.filter((x) => x.untilTick > tick)
  for (const [id, b] of Object.entries(f.blueprints)) if (b.removeAt > 0 && tick >= b.removeAt) delete f.blueprints[id]
  for (const [id, s] of Object.entries(f.sites)) if (s.clearAt > 0 && tick >= s.clearAt) delete f.sites[id]
  f.library = f.library.filter((v) => v.untilTick > tick)
  for (const [key, d] of Object.entries(f.disasters)) {
    if (d.dustUntil && tick >= d.dustUntil) d.dustUntil = 0
    if (d.floodUntil && d.floodUntil !== Number.MAX_SAFE_INTEGER && tick >= d.floodUntil) {
      d.floodUntil = 0
      d.floodM = 0
    }
    if (d.flickerUntil && tick >= d.flickerUntil) d.flickerUntil = 0
    if (d.clearAt && tick >= d.clearAt) delete f.disasters[key]
  }
  f.denies = f.denies.filter((d) => tick - d.tick <= 60 * SEC)
  // A raid ends 120 s after the last deny of its principal.
  f.pirates = f.pirates.filter((p) => tick < p.endTick)
  for (const m of Object.values(f.machines)) m.greyBeacon = m.observedAtMs === null || tick * TICK_MS - m.observedAtMs > 10 * 60_000
  // Festivals: the burst every 10 s, then the end, then the queue.
  for (const fe of f.festivals.active) if (tick > fe.startTick && (tick - fe.startTick) % (10 * SEC) === 0) fe.bursts++
  f.festivals.active = f.festivals.active.filter((fe) => tick < fe.endTick)
  while (f.festivals.active.length < 3 && f.festivals.queue.length > 0) {
    const next = f.festivals.queue.shift() as { id: number; bunting: number }
    startFestival(f, next.id, next.bunting, tick)
  }
  refreshAlert(f)
  steerWeather(f)
  // One legal step toward the target when the previous blend is done; each step blends over 30 game seconds.
  const w = f.weather
  if (w.path.length > 0 && tick >= w.blendUntil) {
    w.state = transitionWeather(w.state, w.path[0])
    w.blendUntil = tick + 5
    w.path = w.target ? weatherPath(w.state, w.target) : []
  }
}
