/**
 * @file inputBatch.ts
 * @description Continuous play for an agent through the same input loop as
 * a person (CITY-CONTROL-R004.3). A batch holds at most 20 samples, one
 * second at 20 Hz; one sample applies per control tick through the person's
 * input path, the held keys and `tick` of `src/engine/avatar.ts`. The
 * person's keys enter the same path. One owner holds continuous input; a
 * person's key press takes it back and pauses the agent's batch.
 */
// spec: CITY-CONTROL-R004.3
import { z } from 'zod'
import { getAvatarState, getInputState, getMode, setMode, tick as tickAvatar } from '../avatar'
import { rejection, type Rejection } from './playerCommands'
import { transitionInputOwner, type InputOwnerEvent } from './inputOwnerMachine'
import type { Observation } from './observe'

export const MAX_BATCH_SAMPLES = 20
/** One control tick at 20 Hz. */
export const CONTROL_TICK_S = 0.05
/** One unit of `look` turns the view this fast. */
export const LOOK_RAD_PER_S = 2
/** The avatar turns 0.002 rad per pointer pixel. */
const AVATAR_RAD_PER_PX = 0.002

const axis = z.number().min(-1).max(1)
const button = z.boolean().optional()

export const sampleSchema = z.strictObject({
  dt: z.number().gt(0).max(CONTROL_TICK_S),
  move: z.strictObject({ x: axis, y: axis }),
  look: z.strictObject({ x: axis, y: axis }),
  buttons: z.strictObject({ jump: button, crouch: button, sprint: button, interact: button, fire: button }),
})
export const batchSchema = z.array(sampleSchema).min(1).max(MAX_BATCH_SAMPLES)

export type InputSample = z.infer<typeof sampleSchema>
export type InputOwner = 'none' | 'agent' | 'human'

/** The controls held during one tick. */
export interface HeldInput {
  moveX: number
  moveY: number
  lookX: number
  lookY: number
  jump: boolean
  crouch: boolean
  sprint: boolean
  interact: boolean
  fire: boolean
}

export interface Pose {
  tick: number
  x: number
  z: number
  heading: number
  velocity: number
}

export interface InputBatchResult {
  /** Samples applied. */
  accepted: number
  /** The pose after each applied tick. */
  poses: Pose[]
  /** The observation after the last applied tick. */
  observation?: Observation
  rejection?: Rejection
}

/** The person's input path: held keys, a look turn and one movement tick. */
export interface InputPath {
  setHeld(held: Readonly<HeldInput>, dt: number): void
  tick(dt: number): void
  pose(into: Pose): void
}

const emptyHeld = (): HeldInput => ({
  moveX: 0,
  moveY: 0,
  lookX: 0,
  lookY: 0,
  jump: false,
  crouch: false,
  sprint: false,
  interact: false,
  fire: false,
})

function clearHeld(h: HeldInput): void {
  h.moveX = 0
  h.moveY = 0
  h.lookX = 0
  h.lookY = 0
  h.jump = false
  h.crouch = false
  h.sprint = false
  h.interact = false
  h.fire = false
}

function copyHeld(from: Readonly<HeldInput>, to: HeldInput): void {
  to.moveX = from.moveX
  to.moveY = from.moveY
  to.lookX = from.lookX
  to.lookY = from.lookY
  to.jump = from.jump
  to.crouch = from.crouch
  to.sprint = from.sprint
  to.interact = from.interact
  to.fire = from.fire
}

function sameHeld(a: Readonly<HeldInput>, b: Readonly<HeldInput>): boolean {
  return (
    a.moveX === b.moveX &&
    a.moveY === b.moveY &&
    a.lookX === b.lookX &&
    a.lookY === b.lookY &&
    a.jump === b.jump &&
    a.crouch === b.crouch &&
    a.sprint === b.sprint &&
    a.interact === b.interact &&
    a.fire === b.fire
  )
}

/** The avatar of `src/engine/avatar.ts` as the input path; it walks from street level. */
export function avatarInputPath(): InputPath {
  if (getMode() === 'Overview') setMode('Street')
  return {
    setHeld(held, dt) {
      const input = getInputState()
      const keys = input.keys
      keys.KeyW = held.moveY > 0
      keys.KeyS = held.moveY < 0
      keys.KeyA = held.moveX < 0
      keys.KeyD = held.moveX > 0
      keys.ShiftLeft = held.sprint
      const turning = held.lookX !== 0 || held.lookY !== 0
      input.pointerLocked = turning
      input.mouseDeltaX = turning ? (held.lookX * LOOK_RAD_PER_S * dt) / AVATAR_RAD_PER_PX : 0
      input.mouseDeltaY = turning ? (-held.lookY * LOOK_RAD_PER_S * dt) / AVATAR_RAD_PER_PX : 0
    },
    tick(dt) {
      tickAvatar(dt)
      getInputState().pointerLocked = false
    },
    pose(into) {
      const a = getAvatarState()
      into.x = a.position.x
      into.z = a.position.z
      into.heading = a.heading
      into.velocity = a.velocity
    },
  }
}

/** The person's keys of `CITY-AVATAR-R006` that enter the same path. */
const HUMAN_KEYS = new Set([
  'KeyW',
  'KeyS',
  'KeyA',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ShiftLeft',
  'ShiftRight',
  'Space',
  'KeyE',
])

export interface InputDriverDeps {
  path: InputPath
  tick(): number
  /** True while the combat play mode is on; `fire` applies only then. */
  combat(): boolean
  observe?(): Observation
  /** A change of the held input at the tick it applies. */
  onInputChange?(tick: number, held: Readonly<HeldInput>): void
  onOwnerChange?(owner: InputOwner): void
}

interface PendingBatch {
  samples: InputSample[]
  next: number
  poses: Pose[]
  resolve(result: InputBatchResult): void
}

export interface InputDriver {
  applyInputBatch(samples: unknown): Promise<InputBatchResult>
  /** Apply one control tick. */
  step(): void
  acquireInput(): Rejection | null
  releaseInput(): void
  owner(): InputOwner
  /** The controls applied on the last tick. */
  held(): Readonly<HeldInput>
  /** A person's key; true when the driver uses it. */
  humanKey(code: string, down: boolean): boolean
  /** The visible toggle: the person takes control or hands it back. */
  toggleControl(): InputOwner
  cancel(): void
  focusLost(): void
  disconnect(): void
}

/** The input driver of one runtime. */
export function createInputDriver(deps: InputDriverDeps): InputDriver {
  const batches: PendingBatch[] = []
  const humanDown: Record<string, boolean> = {}
  const human = emptyHeld()
  const agent = emptyHeld()
  const applied = emptyHeld()
  let owner: InputOwner = 'none'
  let agentWanted = false

  // One explicit machine drives every owner change (CITY-CONTROL-R004.3):
  // no call site sets the owner directly — it applies one event, and the
  // table decides the next state (or raises on an illegal pair).
  const setOwner = (event: InputOwnerEvent): void => {
    const next = transitionInputOwner(owner, event)
    if (next === owner) return
    owner = next
    deps.onOwnerChange?.(owner)
  }

  const finish = (batch: PendingBatch, code?: Rejection['code']): void => {
    const result: InputBatchResult = { accepted: batch.next, poses: batch.poses.slice(0, batch.next) }
    const observation = deps.observe?.()
    if (observation) result.observation = observation
    if (code) result.rejection = rejection(code)
    batch.resolve(result)
  }

  const endBatches = (code?: Rejection['code']): void => {
    while (batches.length > 0) finish(batches.shift() as PendingBatch, code)
  }

  const release = (): void => {
    clearHeld(agent)
    clearHeld(human)
    for (const key of Object.keys(humanDown)) humanDown[key] = false
    if (!sameHeld(applied, agent)) {
      clearHeld(applied)
      deps.path.setHeld(applied, CONTROL_TICK_S)
      deps.onInputChange?.(deps.tick(), applied)
    }
  }

  const takeover = (): void => {
    endBatches('INPUT_OWNED')
    clearHeld(agent)
    setOwner('Takeover')
  }

  const readHuman = (): void => {
    const down = (code: string): boolean => humanDown[code] === true
    human.moveY = (down('KeyW') || down('ArrowUp') ? 1 : 0) - (down('KeyS') || down('ArrowDown') ? 1 : 0)
    human.moveX = (down('KeyD') || down('ArrowRight') ? 1 : 0) - (down('KeyA') || down('ArrowLeft') ? 1 : 0)
    human.sprint = down('ShiftLeft') || down('ShiftRight')
    human.jump = down('Space')
    human.interact = down('KeyE')
  }

  return {
    applyInputBatch(raw) {
      const parsed = batchSchema.safeParse(raw)
      if (!parsed.success) return Promise.resolve({ accepted: 0, poses: [], rejection: rejection('BAD_ARGUMENT') })
      if (owner === 'human') return Promise.resolve({ accepted: 0, poses: [], rejection: rejection('INPUT_OWNED') })
      agentWanted = true
      setOwner('Acquire')
      return new Promise((resolve) => {
        // The poses are allocated with the batch, never per tick.
        const poses = parsed.data.map((): Pose => ({ tick: 0, x: 0, z: 0, heading: 0, velocity: 0 }))
        batches.push({ samples: parsed.data, next: 0, poses, resolve })
      })
    },
    step() {
      const tick = deps.tick()
      const batch = owner === 'agent' ? batches[0] : undefined
      let dt = CONTROL_TICK_S
      let source: HeldInput = human
      if (owner === 'agent') {
        source = agent
        if (batch) {
          const s = batch.samples[batch.next]
          agent.moveX = s.move.x
          agent.moveY = s.move.y
          agent.lookX = s.look.x
          agent.lookY = s.look.y
          agent.jump = s.buttons.jump === true
          agent.crouch = s.buttons.crouch === true
          agent.sprint = s.buttons.sprint === true
          agent.interact = s.buttons.interact === true
          agent.fire = s.buttons.fire === true && deps.combat()
          dt = s.dt
        } else {
          // The timeout: the last sample ended and none is queued.
          clearHeld(agent)
        }
      }
      if (!sameHeld(source, applied)) {
        copyHeld(source, applied)
        deps.onInputChange?.(tick, applied)
      }
      deps.path.setHeld(applied, dt)
      deps.path.tick(dt)
      if (batch) {
        const pose = batch.poses[batch.next]
        deps.path.pose(pose)
        pose.tick = tick
        batch.next++
        if (batch.next === batch.samples.length) finish(batches.shift() as PendingBatch)
      }
    },
    acquireInput() {
      if (owner === 'human') return rejection('INPUT_OWNED')
      agentWanted = true
      setOwner('Acquire')
      return null
    },
    releaseInput() {
      if (owner !== 'agent') return
      endBatches()
      agentWanted = false
      release()
      setOwner('Release')
    },
    owner: () => owner,
    held: () => applied,
    humanKey(code, down) {
      if (!HUMAN_KEYS.has(code)) return false
      humanDown[code] = down
      readHuman()
      if (down && owner === 'agent') takeover()
      return true
    },
    toggleControl() {
      if (owner === 'human') {
        release()
        setOwner(agentWanted ? 'Resume' : 'Abandon')
      } else {
        takeover()
      }
      return owner
    },
    cancel() {
      endBatches()
      release()
    },
    focusLost() {
      endBatches()
      release()
    },
    disconnect() {
      endBatches()
      agentWanted = false
      release()
      setOwner('Disconnect')
    },
  }
}
