/**
 * @file step.ts
 * @description `step`: the one pure function that advances the simulation by
 * one tick (CITY-RUNTIME-R001.1, CITY-AVATAR-R009.7). It reads no clock and
 * no unseeded random value (CITY-RUNTIME-R002.1): time is `state.tick * TICK_MS`
 * and every draw comes from the generator carried in the state.
 *
 * Each tick runs `PHYSICS_SUBSTEPS` substeps of 1/60 s. A substep calls the
 * controller of every simulated actor in ascending id order, then steps each
 * active physics world once. After the substeps the contacts and the triggers
 * are delivered once. Our records of poses and velocities live in `SimState`,
 * so a replay covers them.
 */
import { createWeather, stepWeather, type WeatherSim, type WeatherState } from '../render/weather'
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
import { advanceTimeEvents } from './timeEvents'

/** A control input for one simulated actor (CITY-AVATAR-R009.7); it enters the log like any input. */
export interface ControlInput {
  type: 'control'
  id: number
  control:
    | { kind: 'walker'; velocity: readonly [number, number, number] }
    | { kind: 'wheeled'; input: { throttle: number; steer: number; brake: number; handbrake: boolean } }
    | { kind: 'boat'; input: { throttle: number; steer: number } }
    | { kind: 'plane'; input: { elevator: number; aileron: number; rudder: number; throttle: number } }
    | { kind: 'heli'; input: { collective: number; cyclicPitch: number; cyclicRoll: number; pedal: number } }
}

/** What an actor is, for its controller and its snapshot kind. */
export type ActorKind = 'walker' | 'wheeled' | 'boat' | 'plane' | 'heli' | 'body'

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

/** Everything that can enter a tick. */
export type StepInput =
  | ControlInput
  | { type: 'speed'; value: number }
  /** The city's game second and the weather the alert level asks for (CITY-MAPPING-R002.31); derived each tick, never logged. */
  | { type: 'weather'; gameS: number; target: WeatherState | null }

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
  /** The seeded weather machine (CITY-RENDER-R002.3). */
  weather: WeatherSim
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
  weather: createWeather(seed),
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
  /** Delivered once after the substeps, after the contacts. */
  deliver?: () => void
  /** Runs `run` for the host, which may time it; the simulation never reads the result (CITY-PERF-R014.4). */
  around?: (kind: 'physics', run: () => void) => void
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

/** A free body the engine integrates; it has no controller, only a record. */
export const bodyActor = (world: PhysicsWorld, id: ShapeId): PhysicsActor => ({
  id,
  kind: 'body',
  world,
  step: () => {
    const s = world.bodyState(id)
    if (!s) throw new Error(`unknown body ${id}`)
    return { position: s.position, rotation: s.rotation, velocity: s.velocity }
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

// spec: CITY-AVATAR-R009.7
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
    weather: state.weather,
  }
  const ctx: StepContext = { rand: () => draw(next) }

  for (const input of inputs) {
    if (input.type === 'control') setControl(next.controls, input.id, input.control)
    else if (input.type === 'speed') next.speed = input.value
    else next.weather = stepWeather(next.weather, input.gameS, input.target)
  }
  next.controls.sort(byId)
  next.clockS = (next.clockS + (tickMs / 1000) * next.speed) % 86400
  // spec: CITY-RUNTIME-R005.4 — time events fire at game-minute boundaries;
  // the events are part of the replayed state, not wall-clock events.
  advanceTimeEvents(state.clockS, next.clockS)

  host?.traffic?.(next, tickMs, ctx)
  host?.citizens?.(next, tickMs, ctx)

  if (host) {
    const actors = host.actors.filter((a) => !a.scripted).sort(byId)
    const poses = new Map<ShapeId, ActorPose>()
    const held = new Map(next.controls.map((c) => [c.id, c.control] as const))
    for (let sub = 0; sub < PHYSICS_SUBSTEPS; sub++) {
      const tSec = (state.tick * PHYSICS_SUBSTEPS + sub) * PHYSICS_DT
      for (const actor of actors) poses.set(actor.id, actor.step(held.get(actor.id), PHYSICS_DT, tSec))
      const stepWorlds = (): void => {
        for (const world of host.worlds) stepPhysics(world, PHYSICS_DT)
      }
      if (host.around) host.around('physics', stepWorlds)
      else stepWorlds()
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

/** One actor in a save: our record only, never an engine state blob (CITY-ARCH-R020.4). */
export interface ActorSave {
  id: ShapeId
  kind: ActorKind
  /** Position in centimetres. */
  p: [number, number, number]
  /** Rotation as signed 16-bit fixed point of the unit quaternion. */
  q: [number, number, number, number]
  /** Velocity in signed 16-bit fixed point of 1/256 m/s. */
  v: [number, number, number]
}

const i16 = (x: number): number => Math.max(-32768, Math.min(32767, Math.round(x)))

// spec: CITY-ARCH-R020.4
/** The save of the actors of `state`: poses at 1 cm, rotations and velocities at 16-bit fixed point, ascending by id. */
export const saveActors = (state: SimState): ActorSave[] =>
  [...state.actors]
    .sort(byId)
    .map((a) => ({
      id: a.id,
      kind: a.kind,
      p: [Math.round(a.position[0] * 100), Math.round(a.position[1] * 100), Math.round(a.position[2] * 100)],
      q: [i16(a.rotation[0] * 32767), i16(a.rotation[1] * 32767), i16(a.rotation[2] * 32767), i16(a.rotation[3] * 32767)],
      v: [i16(a.velocity[0] * 256), i16(a.velocity[1] * 256), i16(a.velocity[2] * 256)],
    }))

/** The pose and velocity a save record stands for, to rebuild the engines from in ascending id order. */
export const loadActor = (save: ActorSave): ActorRecord => {
  const q: [number, number, number, number] = [save.q[0] / 32767, save.q[1] / 32767, save.q[2] / 32767, save.q[3] / 32767]
  const len = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) || 1
  return {
    id: save.id,
    kind: save.kind,
    position: [save.p[0] / 100, save.p[1] / 100, save.p[2] / 100],
    rotation: [q[0] / len, q[1] / len, q[2] / len, q[3] / len],
    velocity: [save.v[0] / 256, save.v[1] / 256, save.v[2] / 256],
  }
}

// part of the open row CITY-RUNTIME-R003.1 — the codec lives in `simStateJson.ts` so the main thread can
// save and restore without loading this module; the names stay importable from here.
export { deserializeSimState, serializeSimState } from './simStateJson'
