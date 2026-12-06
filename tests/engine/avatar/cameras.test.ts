/**
 * @file cameras.test.ts
 * @description CITY-AVATAR-R010.4: the cinematic machine's three edges hold
 * and its three illegal pairs raise, a run plays through its keys at their
 * durations, any input mid-path stops it, reduced motion refuses Play, and a
 * path past the 16-key cap refuses.
 */
// spec: CITY-AVATAR-R010.4
import { expect, it } from 'vitest'
import {
  CINEMATIC_PATH_TOO_LONG,
  CinematicMachine,
  IllegalCinematicTransition,
  MAX_CINEMATIC_KEYS,
  REDUCED_MOTION,
  type CinematicKey,
} from '../../../src/engine/avatar/cameras/cinematic'
import type { CameraPose } from '../../../src/engine/avatar/cameraRig'

const poseAt = (x: number): CameraPose => ({ position: [x, 0, 0], quaternion: [0, 0, 0, 1] })

/** The 4-pose path the cell drives: four keys at 100 ms each. */
const fourKeyPath: readonly CinematicKey[] = [
  { pose: poseAt(0), durationMs: 100 },
  { pose: poseAt(1), durationMs: 100 },
  { pose: poseAt(2), durationMs: 100 },
  { pose: poseAt(3), durationMs: 100 },
]

it('cinematic_edges_and_reduced_motion', () => {
  // The cap the row states.
  expect(MAX_CINEMATIC_KEYS).toBe(16)

  // The three edges hold: Off+Play, Playing+Stop and Playing+End.
  const machine = new CinematicMachine()
  expect(machine.state).toBe('Off')
  expect(machine.pose).toBeNull()
  expect(machine.transition('Play', fourKeyPath)).toEqual({ ok: true })
  expect(machine.state).toBe('Playing')
  machine.transition('Stop')
  expect(machine.state).toBe('Off')
  machine.transition('Play', fourKeyPath)
  machine.transition('End')
  expect(machine.state).toBe('Off')

  // The three illegal pairs raise.
  expect(() => new CinematicMachine().transition('Stop')).toThrow(IllegalCinematicTransition)
  expect(() => new CinematicMachine().transition('End')).toThrow(IllegalCinematicTransition)
  machine.transition('Play', fourKeyPath)
  expect(() => machine.transition('Play', fourKeyPath)).toThrow(IllegalCinematicTransition)
  machine.transition('Stop')

  // The run plays through the keys at their durations: halfway of the first
  // segment, then the second key, then past the last duration the machine
  // sends End itself and the pose holds the last key.
  machine.transition('Play', fourKeyPath)
  machine.update(50)
  expect(machine.pose?.position[0]).toBeCloseTo(0.5, 10)
  machine.update(50)
  expect(machine.pose?.position[0]).toBeCloseTo(1, 10)
  machine.update(300)
  expect(machine.state).toBe('Off')
  expect(machine.pose?.position[0]).toBeCloseTo(3, 10)

  // One input mid-path stops playback, and the pose holds where it reached;
  // an input while Off does nothing.
  machine.transition('Play', fourKeyPath)
  machine.update(150)
  machine.input()
  expect(machine.state).toBe('Off')
  expect(machine.pose?.position[0]).toBeCloseTo(1.5, 10)
  machine.input()
  expect(machine.state).toBe('Off')

  // Reduced motion refuses Play and moves nothing.
  const calm = new CinematicMachine({ reducedMotion: true })
  expect(calm.transition('Play', fourKeyPath)).toEqual({ ok: false, error: REDUCED_MOTION })
  expect(calm.state).toBe('Off')
  expect(calm.pose).toBeNull()

  // A path past the 16-key cap refuses, and so does the empty path; both move nothing.
  const tooLong: CinematicKey[] = Array.from({ length: MAX_CINEMATIC_KEYS + 1 }, (_, index) => ({
    pose: poseAt(index),
    durationMs: 100,
  }))
  expect(machine.transition('Play', tooLong)).toEqual({ ok: false, error: CINEMATIC_PATH_TOO_LONG })
  expect(machine.state).toBe('Off')
  expect(machine.transition('Play', [])).toEqual({ ok: false, error: CINEMATIC_PATH_TOO_LONG })
})