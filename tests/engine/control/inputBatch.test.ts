// spec: CITY-CONTROL-R004.3
import { describe, expect, it } from 'vitest'
import { getAvatarState, getInputState, setPosition, setAvatarWorldSeed } from '../../../src/engine/avatar'
import {
  avatarInputPath,
  createInputDriver,
  type InputDriver,
  type InputSample,
} from '../../../src/engine/control/inputBatch'

// The vitest fixture world seed: the avatar's world queries — ground height,
// walkable water — sample it, so the test names it before the first step.
const SEED = 20261120

setAvatarWorldSeed(SEED)

/** The walking speed of `src/engine/avatar.ts`. */
const WALK_SPEED = 3.5

const forward = (n: number, buttons: InputSample['buttons'] = {}): InputSample[] =>
  Array.from({ length: n }, () => ({ dt: 0.05, move: { x: 0, y: 1 }, look: { x: 0, y: 0 }, buttons }))

function rig(): { driver: InputDriver; step(n: number): void; changes: number[] } {
  let tick = 0
  const changes: number[] = []
  const driver = createInputDriver({
    path: avatarInputPath(),
    tick: () => tick,
    combat: () => false,
    onInputChange: (t) => changes.push(t),
  })
  return {
    driver,
    changes,
    step(n) {
      for (let i = 0; i < n; i++) {
        tick++
        driver.step()
      }
    },
  }
}

describe('input batches', () => {
  // spec: CITY-CONTROL-R004.3
  it('batches_are_bounded_owned_and_expire', async () => {
    const { driver, step, changes } = rig()

    // A 25-sample batch refuses BAD_ARGUMENT; so does an axis outside -1..1 or a long dt.
    expect((await driver.applyInputBatch(forward(25))).rejection?.code).toBe('BAD_ARGUMENT')
    expect((await driver.applyInputBatch([{ ...forward(1)[0], move: { x: 0, y: 2 } }])).rejection?.code).toBe('BAD_ARGUMENT')
    expect((await driver.applyInputBatch([{ ...forward(1)[0], dt: 0.1 }])).rejection?.code).toBe('BAD_ARGUMENT')

    // 1 s forward at walking speed moves the avatar within 2% of 3.5 m.
    setPosition(0, 0)
    expect(driver.acquireInput()).toBeNull()
    const start = { ...getAvatarState().position }
    const walk = driver.applyInputBatch(forward(20))
    step(20)
    const walked = await walk
    expect(walked.accepted).toBe(20)
    expect(walked.poses).toHaveLength(20)
    expect(walked.poses.map((p) => p.tick)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1))
    const end = getAvatarState().position
    const distance = Math.hypot(end.x - start.x, end.z - start.z)
    expect(Math.abs(distance - WALK_SPEED * 1) / (WALK_SPEED * 1)).toBeLessThan(0.02)
    // The held control expires on the next tick with no sample queued.
    expect(driver.held().moveY).toBe(1)
    step(1)
    expect(driver.held().moveY).toBe(0)
    expect(changes).toEqual([1, 21])

    // A person's key press mid-batch pauses it with INPUT_OWNED.
    const paused = driver.applyInputBatch(forward(20))
    step(5)
    expect(driver.humanKey('KeyW', true)).toBe(true)
    const pausedResult = await paused
    expect(pausedResult.rejection?.code).toBe('INPUT_OWNED')
    expect(pausedResult.accepted).toBe(5)
    expect(driver.owner()).toBe('human')
    expect((await driver.applyInputBatch(forward(1))).rejection?.code).toBe('INPUT_OWNED')
    expect(driver.acquireInput()?.code).toBe('INPUT_OWNED')
    // The person's key drives the same path.
    step(1)
    expect(driver.held().moveY).toBe(1)
    driver.humanKey('KeyW', false)
    // The toggle hands control back.
    expect(driver.toggleControl()).toBe('agent')
    const resumed = driver.applyInputBatch(forward(2, { sprint: true, jump: true, fire: true }))
    step(2)
    const resumedResult = await resumed
    expect(resumedResult.rejection).toBeUndefined()
    expect(resumedResult.accepted).toBe(2)

    // The disconnect clears held buttons; fire stays off with combat off.
    const held = driver.applyInputBatch(forward(10, { sprint: true, jump: true, fire: true }))
    step(3)
    expect(driver.held()).toMatchObject({ sprint: true, jump: true, fire: false, moveY: 1 })
    expect(getInputState().keys.ShiftLeft).toBe(true)
    driver.disconnect()
    expect((await held).accepted).toBe(3)
    expect(driver.held()).toMatchObject({ sprint: false, jump: false, interact: false, moveY: 0, moveX: 0 })
    expect(getInputState().keys.ShiftLeft).toBe(false)
    expect(getInputState().keys.KeyW).toBe(false)
    expect(driver.owner()).toBe('none')
  })
})
