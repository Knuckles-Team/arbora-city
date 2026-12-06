/**
 * @file walk.test.ts
 * @description CITY-AVATAR-R003: the street-level walker — 6 m/s and a
 * 10.8 m/s sprint over stamina 10 draining 2 per second (the sprint ends
 * at 5 s, the regain of 4 per second waits 0.5 s after the last spend),
 * the 1.2 m jump, the eye at 1.75 m, the STAMINA_EMPTY refusal, and the
 * capsule stopping 0.3 m short of a wall.
 */
// spec: CITY-AVATAR-R003
import { beforeAll, expect, it } from 'vitest'
import { createWalkController, STAMINA_EMPTY } from '../../../src/engine/avatar/walkController'
import { createPhysicsWorld } from '../../../src/engine/physics/jolt/world'
import { PHYSICS_SETTINGS, type PhysicsWorld } from '../../../src/engine/physics/types'
import { startJolt } from '../../support/jolt'

beforeAll(async () => {
  await startJolt()
}, 60_000)

const DT = 1 / 60
const flat = { id: 1, originX: -64, originZ: -64, samples: 129, heights: new Float32Array(129 * 129) }
const world = (id: number, extra: Parameters<PhysicsWorld['loadChunk']>[0] extends infer C ? Partial<C> : never = {}): PhysicsWorld => {
  const w = createPhysicsWorld(id, PHYSICS_SETTINGS.phone)
  w.loadChunk({ chunkId: 1, terrain: flat, ...extra })
  return w
}

const IDLE = { move: { x: 0, y: 0 }, sprint: false, jump: false }
const WALKING = { move: { x: 1, y: 0 }, sprint: false, jump: false }
const SPRINTING = { move: { x: 1, y: 0 }, sprint: true, jump: false }

it('speeds_stamina_jump_and_collision', () => {
  // Speeds and the stamina machine on open ground.
  const open = world(11)
  const walker = createWalkController(open, 900, [0, 0, 0])
  walker.step(IDLE, DT) // settle onto the ground
  const stepN = (input: typeof WALKING, n: number) => {
    let state = walker.step(input, DT)
    for (let i = 1; i < n; i++) state = walker.step(input, DT)
    return state
  }

  // The walk reads 6 m/s: one second covers 6 m, and the eye rides at 1.75 m.
  let state = stepN(WALKING, 60)
  expect(state.position[0]).toBeCloseTo(6, 1)
  expect(state.speed).toBe(6)
  expect(state.position[1]).toBeCloseTo(0, 2)
  expect(state.eye[1]).toBeCloseTo(1.75, 2)

  // The sprint reads 10.8 m/s and drains 2 per second from stamina 10.
  state = stepN(SPRINTING, 60)
  expect(state.position[0]).toBeCloseTo(16.8, 1)
  expect(state.speed).toBe(10.8)
  expect(walker.stamina.value).toBeCloseTo(8, 1)

  // Four more seconds of sprint empty the stamina: the sprint ends at 5 s.
  stepN(SPRINTING, 240)
  expect(walker.stamina.value).toBe(0)
  // On empty stamina the held sprint walks on at 6 m/s.
  state = walker.step(SPRINTING, DT)
  expect(state.speed).toBe(6)
  expect(walker.stamina.value).toBe(0)

  // The regain waits 0.5 s after the last spend, then runs at 4 per second.
  for (let i = 0; i < 24; i++) walker.step(IDLE, DT) // 0.42 s since the spend: still empty
  expect(walker.stamina.value).toBe(0)
  for (let i = 0; i < 30; i++) walker.step(IDLE, DT) // the delay passes and the regain starts
  const regained = walker.stamina.value
  expect(regained).toBeGreaterThan(0)
  for (let i = 0; i < 30; i++) walker.step(IDLE, DT) // exactly half a second of regain
  expect(walker.stamina.value - regained).toBeCloseTo(2, 1) // 4 per second

  // The jump rises 1.2 m and the walker lands again.
  const feet = walker.step(IDLE, DT).position[1]
  state = walker.step({ ...IDLE, jump: true }, DT)
  let peak = state.position[1]
  for (let i = 0; i < 90; i++) {
    state = walker.step(IDLE, DT)
    if (state.position[1] > peak) peak = state.position[1]
  }
  expect(peak - feet).toBeCloseTo(1.2, 1)
  expect(state.grounded).toBe(true)

  // The walker goes before its world: destroying the character against a
  // disposed world is a use-after-free in the wasm memory.
  walker.dispose()
  open.dispose()

  // The capsule stops the walker 0.3 m short of the wall: its face is at x = 10.
  const walled = world(12, { buildings: [{ id: 2, center: [10.5, 2, 0], halfExtents: [0.5, 2, 30] }] })
  const wallWalker = createWalkController(walled, 901, [0, 0, 0])
  wallWalker.step(IDLE, DT)
  let stopped = wallWalker.step(WALKING, DT)
  for (let i = 0; i < 180; i++) stopped = wallWalker.step(WALKING, DT) // 3 s at 6 m/s
  expect(stopped.position[0]).toBeGreaterThan(9.5)
  expect(stopped.position[0]).toBeCloseTo(9.7, 1) // the face minus the 0.3 m radius
  wallWalker.dispose()
  walled.dispose()

  // An action reads canSpend, and a spend above the current value refuses STAMINA_EMPTY.
  const apiWorld = world(13)
  const fresh = createWalkController(apiWorld, 902, [0, 0, 0])
  expect(fresh.stamina.value).toBe(10)
  expect(fresh.stamina.canSpend(10)).toBe(true)
  expect(fresh.stamina.spend(10)).toBe('spent')
  expect(fresh.stamina.value).toBe(0)
  expect(fresh.stamina.canSpend(0.1)).toBe(false)
  expect(fresh.stamina.spend(0.1)).toBe(STAMINA_EMPTY)
  fresh.dispose()
  apiWorld.dispose()
})
