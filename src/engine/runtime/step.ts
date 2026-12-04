/**
 * @file step.ts
 * @description `step`: the one pure function that advances the simulation by
 * one tick (CITY-RUNTIME-R001.1, CITY-AVATAR-R009.7). It reads no clock and
 * no unseeded random value (CITY-RUNTIME-R002.1): time is `state.tick * TICK_MS`
 * and every draw comes from the generator carried in the state. The main
 * thread never calls it; the simulation worker and `replay` do.
 *
 * Each tick runs `PHYSICS_SUBSTEPS` substeps of 1/60 s. A substep calls the
 * controller of every simulated actor in ascending id order, then steps each
 * active physics world once. After the substeps the contacts and the triggers
 * are delivered once. Our records of poses and velocities live in `SimState`,
 * so a replay covers them.
 */
import { PHYSICS_DT, PHYSICS_SUBSTEPS, TICK_MS } from './constants'
import { moveCharacter } from '../physics/jolt/character'
import { stepHeli, stepPlane } from '../physics/jolt/flight'
import { stepHull } from '../physics/jolt/boat'
import { stepWheeled } from '../physics/jolt/wheeled'
import { deliverContacts, stepPhysics } from '../physics/jolt/world'
import type {
  AircraftState,
  BoatState,
  CharacterHandle,
  HullHandle,
  PhysicsWorld,
  Quat,
  ShapeId,
  VehicleInput,
  Vec3,
  WheeledHandle,
} from '../physics/types'
import type { ControlInput, SimInput } from './inputLog'

/** What an actor is, for its controller and its snapshot kind. */
export type ActorKind = 'walker' | 'wheeled' | 'boat' | 'plane' | 'heli'

/** Our record of one simulated actor: pose and velocity, never an engine handle. */
export interface ActorRecord {
  id: ShapeId
  kind: ActorKind
  position: Vec3
  rotation: Quat
  velocity: Vec3
}

/** The intent one actor holds until it is replaced. */
export type ActorControl = ControlInput['control']

export type { ControlInput }

/** Everything that can enter a tick. */
export type StepInput = SimInput | ControlInput | { type: 'speed'; value: number }

/** The whole simulation state `step` reads and returns. */
export interface SimState {
  tick: number
  /** The generator state of `src/engine/core/prng.ts` (mulberry32). */
  rng: number
  /** Time of day in seconds since midnight. */
  clockS: number
  speed: number
  /** Ascending by id. */
  actors: ActorRecord[]
  /** The held control of each actor, ascending by id. */
  controls: Array<{ id: ShapeId; control: ActorControl }>
}

/** The in-game day starts at 08:00 (CITY-RUNTIME-R002.3). */
export const DAY_START_S = 8 * 3600

/** A new state at tick 0. */
export const createSimState = (seed: number, clockS: number = DAY_START_S, speed = 1): SimState => ({
  tick: 0,
  rng: seed >>> 0,
  clockS,
  speed,
  actors: [],
  controls: [],
})

/** One draw of the generator carried in the state; advances `state.rng` (the state is the caller's own copy). */
export const draw = (state: { rng: number }): number => {
  state.rng = (state.rng + 0x6d2b79f5) | 0
  let t = Math.imul(state.rng ^ (state.rng >>> 15), 1 | state.rng)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/** What an actor's controller returns after one substep. */
export interface ActorPose {
  position: Vec3
  rotation: Quat
  velocity: Vec3
}

/** One simulated actor in a physics world. Data-driven actors set `scripted` and skip the controllers. */
export interface PhysicsActor {
  readonly id: ShapeId
  readonly kind: ActorKind
  readonly world: PhysicsWorld
  /** True for a vehicle that follows its route (CITY-TRAFFIC-R006): it is not stepped here. */
  readonly scripted?: boolean
  /** One substep of intent; `tSec` is the simulation time of the substep. */
  step(control: ActorControl | undefined, dt: number, tSec: number): ActorPose
}

/** The draw handle the callbacks use: it advances the generator of the state being stepped. */
export interface StepContext {
  rand(): number
}

/** What the worker supplies to `step`: the actors, their worlds and the other systems of the tick. */
export interface StepHost {
  actors: readonly PhysicsActor[]
  /** The active worlds in ascending frame order; each steps once per substep. */
  worlds: readonly PhysicsWorld[]
  /** Traffic of `CITY-TRAFFIC-R006`, then citizens. */
  traffic?: (next: SimState, tickMs: number, ctx: StepContext) => void
  citizens?: (next: SimState, tickMs: number, ctx: StepContext) => void
  /** Form state and every other input the physics does not read. */
  input?: (input: SimInput) => void
  /** Delivered once after the substeps, after the contacts. */
  deliver?: () => void
}

const IDENTITY: Quat = [0, 0, 0, 1]
const IDLE_VEHICLE: VehicleInput = { throttle: 0, steer: 0, brake: 0, handbrake: false }

const fromState = (s: { position: Vec3; rotation: Quat; velocity: Vec3 }): ActorPose => ({ position: s.position, rotation: s.rotation, velocity: s.velocity })

/** A walker: the engine's virtual character moved by its intent velocity. */
export const walkerActor = (world: PhysicsWorld, handle: CharacterHandle): PhysicsActor => ({
  id: handle.id,
  kind: 'walker',
  world,
  step: (control, dt) => {
    const v = control?.kind === 'walker' ? control.velocity : ([0, 0, 0] as Vec3)
    const s = moveCharacter(world, handle, v, dt)
    return { position: s.position, rotation: IDENTITY, velocity: s.velocity }
  },
})

/** A wheeled vehicle on the engine controller. */
export const wheeledActor = (world: PhysicsWorld, handle: WheeledHandle, scripted = false): PhysicsActor => ({
  id: handle.id,
  kind: 'wheeled',
  world,
  scripted,
  step: (control, dt) => fromState(stepWheeled(world, handle, control?.kind === 'wheeled' ? control.input : IDLE_VEHICLE, dt)),
})

/** A boat on its buoyancy impulses. */
export const boatActor = (world: PhysicsWorld, handle: HullHandle): PhysicsActor => ({
  id: handle.id,
  kind: 'boat',
  world,
  step: (control, dt, tSec) => {
    const s: BoatState = stepHull(world, handle, control?.kind === 'boat' ? control.input : { throttle: 0, steer: 0 }, tSec, dt)
    return fromState(s)
  },
})

/** A plane under our flight forces. */
export const planeActor = (world: PhysicsWorld, handle: HullHandle): PhysicsActor => ({
  id: handle.id,
  kind: 'plane',
  world,
  step: (control, dt) => {
    const s: AircraftState = stepPlane(world, handle, control?.kind === 'plane' ? control.input : { elevator: 0, aileron: 0, rudder: 0, throttle: 0 }, dt)
    return fromState(s)
  },
})

/** A helicopter under our rotor forces. */
export const heliActor = (world: PhysicsWorld, handle: HullHandle): PhysicsActor => ({
  id: handle.id,
  kind: 'heli',
  world,
  step: (control, dt) => {
    const s: AircraftState = stepHeli(world, handle, control?.kind === 'heli' ? control.input : { collective: 0, cyclicPitch: 0, cyclicRoll: 0, pedal: 0 }, dt)
    return fromState(s)
  },
})

const byId = <T extends { id: number }>(a: T, b: T): number => a.id - b.id

const setControl = (controls: SimState['controls'], id: ShapeId, control: ActorControl): void => {
  const at = controls.findIndex((c) => c.id === id)
  if (at >= 0) controls[at] = { id, control }
  else controls.push({ id, control })
}

// spec: CITY-RUNTIME-R001.1, CITY-AVATAR-R009.7
/**
 * Advance `state` by one tick of `tickMs` and return the next state. The input state is not changed. Order
 * within a tick: inputs, traffic, citizens, then `PHYSICS_SUBSTEPS` physics substeps, then contacts and triggers.
 */
export const step = (state: SimState, inputs: readonly StepInput[], tickMs: number, host?: StepHost): SimState => {
  const next: SimState = {
    tick: state.tick + 1,
    rng: state.rng,
    clockS: state.clockS,
    speed: state.speed,
    actors: state.actors.map((a) => ({ ...a })),
    controls: state.controls.map((c) => ({ ...c })),
  }
  const ctx: StepContext = { rand: () => draw(next) }

  for (const input of inputs) {
    if (input.type === 'control') setControl(next.controls, input.id, input.control)
    else if (input.type === 'speed') next.speed = input.value
    else host?.input?.(input)
  }
  next.controls.sort(byId)
  next.clockS = (next.clockS + (tickMs / 1000) * next.speed) % 86400

  host?.traffic?.(next, tickMs, ctx)
  host?.citizens?.(next, tickMs, ctx)

  if (host) {
    const actors = host.actors.filter((a) => !a.scripted).sort(byId)
    const poses = new Map<ShapeId, ActorPose>()
    const held = new Map(next.controls.map((c) => [c.id, c.control] as const))
    for (let sub = 0; sub < PHYSICS_SUBSTEPS; sub++) {
      const tSec = (state.tick * PHYSICS_SUBSTEPS + sub) * PHYSICS_DT
      for (const actor of actors) poses.set(actor.id, actor.step(held.get(actor.id), PHYSICS_DT, tSec))
      for (const world of host.worlds) stepPhysics(world, PHYSICS_DT)
    }
    for (const world of host.worlds) deliverContacts(world)
    host.deliver?.()
    for (const actor of actors) {
      const pose = poses.get(actor.id)
      if (!pose) continue
      const record: ActorRecord = { id: actor.id, kind: actor.kind, position: pose.position, rotation: pose.rotation, velocity: pose.velocity }
      const at = next.actors.findIndex((r) => r.id === actor.id)
      if (at >= 0) next.actors[at] = record
      else next.actors.push(record)
    }
    next.actors.sort(byId)
  }
  return next
}

/** Tick time in seconds, for callers that need `state.tick * TICK_MS`. */
export const tickSeconds = (state: SimState): number => (state.tick * TICK_MS) / 1000
