/**
 * @file observe.ts
 * @description What an agent or a person may see of the game at the latest
 * control tick (CITY-CONTROL-R004.1): a bounded observation built from the
 * runtime snapshot. It holds at most 200 entities within 500 m of the
 * player's avatar, nearest first, with the snapshot's stable ids, and its
 * JSON stays under 64 KiB. Entities the viewer may not read are absent.
 */
// spec: CITY-CONTROL-R004.1
import { MAX_ENTITIES, type SnapshotView } from '../runtime/snapshot'
import type { SelectionHit } from '../core/types'

export const OBSERVE_MAX_ENTITIES = 200
export const OBSERVE_RADIUS_M = 500
export const OBSERVATION_MAX_BYTES = 64 * 1024

/** The snapshot `kind` byte, by name. */
export const ENTITY_KINDS = ['character', 'presence', 'player'] as const
export type EntityKind = (typeof ENTITY_KINDS)[number]

/** The stable snapshot id of a string entity id: 32-bit FNV-1a, never 0. */
export function snapshotId(key: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h === 0 ? 1 : h
}

export interface ObservedEntity {
  id: number
  key: string
  kind: EntityKind
  state: number
  x: number
  y: number
  z: number
  distance: number
}

export interface ObservationView {
  mode: '3d' | '2d'
  cameraMode: string
  speed: number
  avatar: { x: number; z: number; heading: number; mode: string }
}

/** One verb the player may send now, with its constraints. */
export interface ActionSummary {
  name: string
  family: string
  constraints: string
}

export interface Observation {
  tick: number
  view: ObservationView
  selection: SelectionHit | null
  entities: ObservedEntity[]
  resources: Record<string, number>
  objectives: string[]
  actions: ActionSummary[]
}

export interface ObserveInput {
  tick: number
  snapshot: SnapshotView
  /** The string id of each snapshot id written this tick. */
  keys: ReadonlyMap<number, string>
  origin: { x: number; y: number; z: number }
  /** Whether the viewer may read this entity; the source capabilities decide. */
  readable(key: string): boolean
  view: ObservationView
  selection: SelectionHit | null
  resources: Record<string, number>
  objectives: string[]
  actions: ActionSummary[]
}

const mm = (v: number): number => Math.round(v * 1000) / 1000

/** Build one bounded observation from the snapshot. */
export function observe(input: ObserveInput): Observation {
  const { snapshot, origin } = input
  const candidates: ObservedEntity[] = []
  const used = Math.min(MAX_ENTITIES, snapshot.ids.length)
  const radius2 = OBSERVE_RADIUS_M * OBSERVE_RADIUS_M
  for (let slot = 0; slot < used; slot++) {
    const id = snapshot.ids[slot]
    if (id === 0) continue
    const key = input.keys.get(id)
    if (key === undefined || !input.readable(key)) continue
    const x = snapshot.pos[slot * 3]
    const y = snapshot.pos[slot * 3 + 1]
    const z = snapshot.pos[slot * 3 + 2]
    const d2 = (x - origin.x) ** 2 + (y - origin.y) ** 2 + (z - origin.z) ** 2
    if (d2 > radius2) continue
    candidates.push({
      id,
      key,
      kind: ENTITY_KINDS[snapshot.kind[slot]] ?? 'character',
      state: snapshot.state[slot],
      x: mm(x),
      y: mm(y),
      z: mm(z),
      distance: Math.sqrt(d2),
    })
  }
  candidates.sort((a, b) => a.distance - b.distance || a.id - b.id)
  const entities = candidates.slice(0, OBSERVE_MAX_ENTITIES)
  for (const e of entities) e.distance = mm(e.distance)
  const observation: Observation = {
    tick: input.tick,
    view: input.view,
    selection: input.selection,
    entities,
    resources: input.resources,
    objectives: input.objectives,
    actions: input.actions,
  }
  // The bound holds whatever the strings: drop the farthest until it fits.
  while (entities.length > 0 && new TextEncoder().encode(JSON.stringify(observation)).length >= OBSERVATION_MAX_BYTES) {
    entities.length = Math.floor(entities.length * 0.9)
  }
  return observation
}
