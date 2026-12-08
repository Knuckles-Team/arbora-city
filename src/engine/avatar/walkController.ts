/**
 * @file walkController.ts
 * @description CITY-AVATAR-R003: walking at street level. The walker keeps
 * the eye at 1.75 m above the terrain, walks at 6 m/s and sprints at
 * 10.8 m/s over stamina 10 — draining 2 per second, regaining 4 per
 * second from 0.5 s after the last spend — and jumps 1.2 m. Movement goes
 * through the capsule controller of CITY-AVATAR-R009.2, so the walker
 * collides with building boxes and props with its 0.3 m radius.
 */
// spec: CITY-AVATAR-R003
import { createCharacter, destroyCharacter, moveCharacter } from '../physics/jolt/character'
import type { CharacterHandle, PhysicsWorld, ShapeId, Vec3 } from '../physics/types'

/** The numbers the row states. */
export const WALK = {
  speedM: 6,
  sprintSpeedM: 10.8,
  staminaMax: 10,
  drainPerS: 2,
  regenPerS: 4,
  regenDelayS: 0.5,
  jumpHeightM: 1.2,
  eyeHeightM: 1.75,
} as const

/** The world gravity in m/s squared; the jump speed follows from it. */
const GRAVITY_M = 9.81

/** The launch speed that carries the feet `jumpHeightM` up: v² = 2 g h. */
const JUMP_VELOCITY_M = Math.sqrt(2 * GRAVITY_M * WALK.jumpHeightM)

/** The refusal a spend above the current stamina gives. */
export const STAMINA_EMPTY = 'STAMINA_EMPTY'

/** What a spend gave: the stamina, or the refusal. */
export type SpendResult = 'spent' | typeof STAMINA_EMPTY

/** One frame's walking intent. */
export interface WalkInput {
  /** Strafe x and forward y, each -1 to 1; forward reads as the world -Z. */
  readonly move: { readonly x: number; readonly y: number }
  /** The sprint action held. */
  readonly sprint: boolean
  /** True on the frame the jump is pressed, while grounded. */
  readonly jump: boolean
}

/** The stamina every action reads before it spends. */
export interface WalkStamina {
  readonly value: number
  /** Whether a spend of `cost` fits the current value. */
  canSpend(cost: number): boolean
  /** Takes the cost, or refuses it with STAMINA_EMPTY. */
  spend(cost: number): SpendResult
}

/** One frame's walking report; the same object is written in place (CITY-ARCH-R017). */
export interface WalkState {
  /** The feet, written in place. */
  position: Vec3
  /** The eye at 1.75 m above the feet, written in place. */
  eye: Vec3
  /** Whether the capsule stands on the ground. */
  grounded: boolean
  /** The horizontal speed applied this step, in m/s. */
  speed: number
  /** The stamina value this step. */
  stamina: number
}

/** The street-level walker. */
export interface WalkController {
  readonly stamina: WalkStamina
  /** Applies one frame of intent through the R009.2 capsule. */
  step(input: WalkInput, dt: number): WalkState
  /** Frees the engine objects. */
  dispose(): void
}

/** Creates the walker with its feet at `spawn`. */
export function createWalkController(world: PhysicsWorld, id: ShapeId, spawn: Vec3): WalkController {
  const character: CharacterHandle = createCharacter(world, id, spawn)
  const position: [number, number, number] = [spawn[0], spawn[1], spawn[2]]
  const eye: [number, number, number] = [spawn[0], spawn[1] + WALK.eyeHeightM, spawn[2]]
  const velocity: [number, number, number] = [0, 0, 0]
  const state: WalkState = { position, eye, grounded: false, speed: 0, stamina: WALK.staminaMax }

  let staminaValue: number = WALK.staminaMax
  // Infinity until the first spend: the regain delay counts from the last spend.
  let sinceSpend = Number.POSITIVE_INFINITY

  const stamina: WalkStamina = {
    get value(): number {
      return staminaValue
    },
    canSpend(cost: number): boolean {
      return staminaValue >= cost
    },
    spend(cost: number): SpendResult {
      if (staminaValue < cost) return STAMINA_EMPTY
      staminaValue = staminaValue - cost <= 1e-9 ? 0 : staminaValue - cost
      sinceSpend = 0
      return 'spent'
    },
  }

  const step = (input: WalkInput, dt: number): WalkState => {
    const mx = input.move.x
    const my = input.move.y
    const rawMag = Math.sqrt(mx * mx + my * my)
    // A full deflection reads the row's speed; a diagonal never speeds the walker up.
    const inv = rawMag > 1 ? 1 / rawMag : 1
    const deflection = rawMag > 1 ? 1 : rawMag
    const moving = rawMag > 0
    const sprinting = input.sprint && moving && staminaValue > 0

    if (sprinting) {
      staminaValue = staminaValue - WALK.drainPerS * dt <= 1e-9 ? 0 : staminaValue - WALK.drainPerS * dt
      sinceSpend = 0
    } else {
      sinceSpend += dt
      if (sinceSpend >= WALK.regenDelayS && staminaValue < WALK.staminaMax) {
        staminaValue = Math.min(WALK.staminaMax, staminaValue + WALK.regenPerS * dt)
      }
    }

    const base = sprinting ? WALK.sprintSpeedM : WALK.speedM
    velocity[0] = mx * inv * base
    // Forward reads as the world -Z.
    velocity[2] = -my * inv * base
    velocity[1] = input.jump && state.grounded ? JUMP_VELOCITY_M : 0

    const result = moveCharacter(world, character, velocity, dt)
    position[0] = result.position[0]
    position[1] = result.position[1]
    position[2] = result.position[2]
    eye[0] = position[0]
    eye[1] = position[1] + WALK.eyeHeightM
    eye[2] = position[2]
    state.grounded = result.grounded
    state.speed = deflection * base
    state.stamina = staminaValue
    return state
  }

  const dispose = (): void => {
    destroyCharacter(world, character)
  }

  return { stamina, step, dispose }
}
