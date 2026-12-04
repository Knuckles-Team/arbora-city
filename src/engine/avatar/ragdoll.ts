/**
 * @file ragdoll.ts
 * @description Ragdoll after a knockout is an explicit machine (CITY-AVATAR-R024).
 * `Active` runs one engine ragdoll of 11 bodies; it settles when every bone is
 * under 0.1 m/s for 1.0 s or after 5 s. On a phone at most 4 ragdolls are active
 * at once and the oldest settles first.
 */
import {
  applyRagdollImpulse,
  createRagdoll,
  ragdollBones,
  removeRagdoll,
  type RagdollHandle,
} from '../physics/jolt/ragdoll'
import type { BodyState, PhysicsWorld, ShapeId, Vec3 } from '../physics/types'

export type RagdollState = 'Inactive' | 'Active' | 'Settled'
export type RagdollEvent = 'Knockout' | 'Settle' | 'Recover'

/** Raised for any state and event pair outside the three edges. */
export class IllegalRagdollTransition extends Error {
  readonly state: RagdollState
  readonly event: RagdollEvent
  constructor(state: RagdollState, event: RagdollEvent) {
    super(`IllegalRagdollTransition: ${event} in ${state}`)
    this.name = 'IllegalRagdollTransition'
    this.state = state
    this.event = event
  }
}

const EDGES: Readonly<Record<string, RagdollState>> = Object.freeze({
  'Inactive:Knockout': 'Active',
  'Active:Settle': 'Settled',
  'Settled:Recover': 'Inactive',
})

// spec: CITY-AVATAR-R024
export class RagdollMachine {
  private current: RagdollState = 'Inactive'
  get state(): RagdollState {
    return this.current
  }
  send(event: RagdollEvent): RagdollState {
    const next = EDGES[`${this.current}:${event}`]
    if (!next) throw new IllegalRagdollTransition(this.current, event)
    this.current = next
    return next
  }
}

/** A bone is still under this speed, in m/s. */
export const SETTLE_SPEED_MPS = 0.1
/** Every bone must stay still this long, in seconds. */
export const SETTLE_HOLD_S = 1.0
/** A ragdoll settles after this long whatever it does, in seconds. */
export const SETTLE_MAX_S = 5
/** Active ragdolls allowed at once on a phone. */
export const PHONE_ACTIVE_CAP = 4

interface Actor {
  readonly machine: RagdollMachine
  handle: RagdollHandle | undefined
  ageS: number
  stillS: number
  /** Order of knockout, for the oldest-first rule. */
  readonly order: number
  /** The bone poses kept when the ragdoll settled. */
  pose: BodyState[] | undefined
}

/** The ragdolls of one physics world. */
export interface RagdollSystem {
  /** Start a ragdoll for `id` standing at `feet`; `hit` gives the bone and impulse of the blow. */
  knockout(id: ShapeId, feet: Vec3, yaw?: number, hit?: { bone: number; impulse: Vec3 }): void
  /** Return a settled ragdoll to `Inactive` (the get-up clip plays on the presentation side). */
  recover(id: ShapeId): void
  state(id: ShapeId): RagdollState
  /** The 11 bone states while `Active`, or the kept ones once `Settled`. */
  bones(id: ShapeId): readonly BodyState[] | undefined
  activeCount(): number
}

export interface RagdollSystemOptions {
  /** The most ragdolls active at once; `PHONE_ACTIVE_CAP` on a phone, unlimited otherwise. */
  maxActive?: number
}

const systems = new WeakMap<RagdollSystem, { world: PhysicsWorld; actors: Map<ShapeId, Actor>; maxActive: number }>()

// spec: CITY-AVATAR-R024
export const createRagdollSystem = (world: PhysicsWorld, options: RagdollSystemOptions = {}): RagdollSystem => {
  const actors = new Map<ShapeId, Actor>()
  const maxActive = options.maxActive ?? Infinity
  let counter = 0
  const get = (id: ShapeId): Actor => {
    let a = actors.get(id)
    if (!a) actors.set(id, (a = { machine: new RagdollMachine(), handle: undefined, ageS: 0, stillS: 0, order: 0, pose: undefined }))
    return a
  }
  const active = (): Array<[ShapeId, Actor]> => [...actors].filter(([, a]) => a.machine.state === 'Active')
  const settle = (a: Actor): void => {
    a.machine.send('Settle')
    if (a.handle) {
      a.pose = ragdollBones(world, a.handle)
      removeRagdoll(world, a.handle)
      a.handle = undefined
    }
  }
  const system: RagdollSystem = {
    knockout(id, feet, yaw = 0, hit) {
      const prior = actors.get(id)
      const a: Actor = { machine: prior?.machine ?? new RagdollMachine(), handle: undefined, ageS: 0, stillS: 0, order: counter++, pose: undefined }
      // Refuse before any ragdoll is settled to make room: only an Inactive avatar can be knocked out.
      if (a.machine.state !== 'Inactive') a.machine.send('Knockout')
      while (active().length >= maxActive) {
        const oldest = active().sort((x, y) => x[1].order - y[1].order)[0]
        if (!oldest) break
        settle(oldest[1])
      }
      a.machine.send('Knockout')
      actors.set(id, a)
      a.handle = createRagdoll(world, id, feet, yaw)
      if (hit) applyRagdollImpulse(world, a.handle, hit.bone, hit.impulse)
    },
    recover(id) {
      const a = get(id)
      a.machine.send('Recover')
      a.pose = undefined
    },
    state: (id) => actors.get(id)?.machine.state ?? 'Inactive',
    bones(id) {
      const a = actors.get(id)
      if (!a) return undefined
      return a.handle ? ragdollBones(world, a.handle) : a.pose
    },
    activeCount: () => active().length,
  }
  systems.set(system, { world, actors, maxActive })
  return system
}

// spec: CITY-AVATAR-R024
/**
 * Advance the settle clocks of every active ragdoll by `dt` seconds. Call after `stepPhysics`. A ragdoll settles
 * when every bone has been under 0.1 m/s for 1.0 s, or after 5 s.
 */
export const stepRagdoll = (system: RagdollSystem, dt: number): void => {
  const s = systems.get(system)
  if (!s) return
  for (const [, a] of [...s.actors].sort((x, y) => x[0] - y[0])) {
    if (a.machine.state !== 'Active' || !a.handle) continue
    a.ageS += dt
    const still = ragdollBones(s.world, a.handle).every((b) => Math.sqrt(b.velocity[0] * b.velocity[0] + b.velocity[1] * b.velocity[1] + b.velocity[2] * b.velocity[2]) < SETTLE_SPEED_MPS)
    a.stillS = still ? a.stillS + dt : 0
    if (a.stillS >= SETTLE_HOLD_S || a.ageS >= SETTLE_MAX_S) {
      a.machine.send('Settle')
      a.pose = ragdollBones(s.world, a.handle)
      removeRagdoll(s.world, a.handle)
      a.handle = undefined
    }
  }
}
