/**
 * @file triggers.ts
 * @description Triggers are sensor bodies that start entries and stops
 * (CITY-AVATAR-R009.6): a box of 1.5 x 2.5 x 1.0 m at each building door, a
 * sphere of 3 m radius at each enterable vehicle's seat and a sphere of 4 m
 * radius at each mission stop. Sensor contacts with the avatar body become
 * `TriggerEnter` and `TriggerExit` events, delivered after the substeps in the
 * sorted order of CITY-AVATAR-R022.
 */
import { dcos, dsin } from '../../arch/detmath'
import { LAYERS } from '../layers'
import type { PhysicsWorld, ShapeId, Vec3 } from '../types'
import { PhysicsError, internals } from './world'

/** What a trigger starts. */
export type TriggerKind = 'door' | 'seat' | 'stop'

/** Door box size in metres: width, height, depth. */
export const DOOR_BOX_M = [1.5, 2.5, 1.0] as const
/** Seat sphere radius in metres. */
export const SEAT_RADIUS_M = 3
/** Mission stop sphere radius in metres. */
export const STOP_RADIUS_M = 4

/** One trigger to add: our body id, the kind, the id of what it targets and its centre. */
export interface TriggerDesc {
  readonly id: ShapeId
  readonly kind: TriggerKind
  /** Our id of the building, vehicle or stop. */
  readonly target: string
  readonly center: Vec3
  /** Door yaw in radians. */
  readonly yaw?: number
  /** True for a connector building's door, which also reaches its control panel. */
  readonly connector?: boolean
}

/** One delivered crossing. */
export interface TriggerEvent {
  readonly type: 'TriggerEnter' | 'TriggerExit'
  readonly triggerId: ShapeId
  readonly kind: TriggerKind
  readonly target: string
}

/** What `interact` starts while the avatar stands in a trigger. */
export type TriggerCommand =
  | { readonly type: 'EnterBuilding'; readonly target: string; readonly panel: boolean }
  | { readonly type: 'EnterVehicle'; readonly target: string }

const descs = new WeakMap<object, Map<ShapeId, TriggerDesc>>()

// spec: CITY-AVATAR-R009.6
/** Add the sensor body of one trigger. */
export const createTrigger = (world: PhysicsWorld, desc: TriggerDesc): void => {
  const w = internals(world)
  const j = w.jolt
  const shape =
    desc.kind === 'door'
      ? new j.BoxShape(new j.Vec3(DOOR_BOX_M[0] / 2, DOOR_BOX_M[1] / 2, DOOR_BOX_M[2] / 2))
      : new j.SphereShape(desc.kind === 'seat' ? SEAT_RADIUS_M : STOP_RADIUS_M)
  const yaw = desc.yaw ?? 0
  w.createBody(desc.id, shape, desc.center, [0, dsin(yaw / 2), 0, dcos(yaw / 2)], 'static', LAYERS.trigger, undefined, undefined, true)
  let map = descs.get(w)
  if (!map) descs.set(w, (map = new Map()))
  map.set(desc.id, desc)
}

/** The avatar's view of the triggers of one world. */
export interface TriggerTracker {
  /** Drain the sensor contacts of the substeps and return the avatar's crossings in sorted order. */
  deliver(): TriggerEvent[]
  /** The triggers the avatar stands in, in ascending id order. */
  inside(): TriggerEvent[]
  /** What `interact` starts now, or `undefined` when the avatar stands in no door or seat. Seats win over doors. */
  interact(): TriggerCommand | undefined
}

// spec: CITY-AVATAR-R009.6
/**
 * Track the contacts of one avatar body with the triggers of `world`. `onTrigger` receives each crossing after
 * the substeps; the avatar controller registers itself here.
 */
export const createTriggerTracker = (world: PhysicsWorld, avatarId: ShapeId, onTrigger?: (event: TriggerEvent) => void): TriggerTracker => {
  const w = internals(world)
  const within = new Set<ShapeId>()
  const lookup = (id: ShapeId): TriggerDesc => {
    const found = descs.get(w)?.get(id)
    if (!found) throw new PhysicsError('BAD_ARGUMENT', `unknown trigger ${id}`)
    return found
  }
  const event = (type: TriggerEvent['type'], desc: TriggerDesc): TriggerEvent => ({ type, triggerId: desc.id, kind: desc.kind, target: desc.target })
  return {
    deliver() {
      const raw = w.sensorEvents.splice(0, w.sensorEvents.length)
      // Sorted by trigger id; the engine's arrival order holds within one trigger (CITY-AVATAR-R022).
      const mine = raw.map((e, i) => ({ e, i })).filter(({ e }) => e[1] === avatarId && descs.get(w)?.has(e[0]))
      mine.sort((a, b) => a.e[0] - b.e[0] || a.i - b.i)
      const out: TriggerEvent[] = []
      for (const { e } of mine) {
        const [sensor, , entered] = e
        const desc = lookup(sensor)
        if (entered === within.has(sensor)) continue
        if (entered) within.add(sensor)
        else within.delete(sensor)
        out.push(event(entered ? 'TriggerEnter' : 'TriggerExit', desc))
      }
      if (onTrigger) for (const ev of out) onTrigger(ev)
      return out
    },
    inside() {
      return [...within].sort((a, b) => a - b).map((id) => event('TriggerEnter', lookup(id)))
    },
    interact() {
      const here = [...within].sort((a, b) => a - b).map(lookup)
      const seat = here.find((d) => d.kind === 'seat')
      if (seat) return { type: 'EnterVehicle', target: seat.target }
      const door = here.find((d) => d.kind === 'door')
      if (door) return { type: 'EnterBuilding', target: door.target, panel: door.connector === true }
      return undefined
    },
  }
}
