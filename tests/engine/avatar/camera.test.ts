/**
 * @file camera.test.ts
 * @description CITY-AVATAR-R002: the camera at 120 Hz through each stated
 * transition — no frame-to-frame jump above the tween speed bound — and a
 * second request mid-tween queues and starts when the first ends.
 */
// spec: CITY-AVATAR-R002
import { expect, it } from 'vitest'
import { createCameraRig, type CameraPose } from '../../../src/engine/avatar/cameraRig'

// The vitest fixture world seed: the seed the shipped world was generated
// under, named here so the rig's coast queries read the fixture world.
const SEED = 20261120

/** A pose at (x, y, z) metres, yawed `yawDeg` about the up axis. */
function pose(x: number, y: number, z: number, yawDeg: number): CameraPose {
  const yaw = (yawDeg * Math.PI) / 180
  return { position: [x, y, z], quaternion: [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)] }
}

function distance(a: readonly number[], b: readonly number[]): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
}

/** The angle between two unit quaternions, in radians. */
function angleBetween(a: readonly number[], b: readonly number[]): number {
  const dot = Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))
  return 2 * Math.acos(dot)
}

const DT_MS = 1000 / 120 // 120 Hz sampling
/** Ease-in-out (smoothstep) peaks at 1.5x the mean rate. */
const PEAK = 1.5

/** Samples one move tween at 120 Hz; every jump stays under the speed bound. */
function sampleMove(from: CameraPose, to: CameraPose, durationMs: number): void {
  const rig = createCameraRig(from, SEED)
  rig.tweenTo(to, durationMs)
  const total = distance(from.position, to.position)
  const turn = angleBetween(from.quaternion, to.quaternion)
  const boundPos = (PEAK * total * DT_MS) / durationMs
  const boundRot = (PEAK * turn * DT_MS) / durationMs
  // The rig owns its pose and mutates it in place: the test keeps copies.
  let prevPos: [number, number, number] = [...rig.pose.position]
  let prevQuat: [number, number, number, number] = [...rig.pose.quaternion]
  let elapsed = 0
  while (rig.tweening) {
    rig.update(DT_MS)
    elapsed += DT_MS
    const jump = distance(prevPos, rig.pose.position)
    expect(jump, `position jump at ${elapsed} ms`).toBeLessThanOrEqual(boundPos * (1 + 1e-6))
    const twist = angleBetween(prevQuat, rig.pose.quaternion)
    expect(twist, `orientation jump at ${elapsed} ms`).toBeLessThanOrEqual(boundRot * (1 + 1e-6))
    prevPos = [...rig.pose.position]
    prevQuat = [...rig.pose.quaternion]
  }
  expect(rig.pose.position).toEqual(to.position)
  for (let i = 0; i < 4; i += 1) {
    expect(rig.pose.quaternion[i], `quaternion ${i}`).toBeCloseTo(to.quaternion[i], 9)
  }
  expect(rig.fade).toBe(1)
}

it('tweens_are_continuous_and_queue', () => {
  const overview = pose(0, 150, 220, 0)
  const street = pose(12, 1.75, 34, 45)
  const firstPerson = pose(12, 1.75, 30, 90)
  const vehicle = pose(-40, 2.2, 80, 180)
  const interior = pose(4, 3.1, -8, 270)

  // The stated durations: Overview to Street 1.0 s, Street to FirstPerson
  // 0.5 s, into or out of Vehicle 0.8 s.
  sampleMove(overview, street, 1000)
  sampleMove(street, firstPerson, 500)
  sampleMove(street, vehicle, 800)
  sampleMove(vehicle, street, 800)
  sampleMove(firstPerson, street, 500)

  // Into or out of Interior: a 0.3 s fade out, the scene swap, a 0.3 s fade
  // in — the pose changes only at the swap, under a fully faded screen.
  for (const [from, to] of [[street, interior], [interior, firstPerson]] as const) {
    const rig = createCameraRig(from, SEED)
    let swaps = 0
    rig.tweenTo(to, 300, { fade: true, onSwap: () => { swaps += 1 } })
    rig.update(150) // half of the fade out: half faded
    expect(rig.fade).toBeCloseTo(0.5, 6)
    expect(rig.pose.position).toEqual(from.position)
    rig.update(150) // the fade out ends: fully faded, swapped once
    expect(rig.fade).toBe(0)
    expect(swaps).toBe(1)
    expect(rig.pose.position).toEqual(to.position)
    rig.update(150) // half of the fade in
    expect(rig.fade).toBeCloseTo(0.5, 6)
    rig.update(150) // the fade in ends
    expect(rig.fade).toBe(1)
    expect(swaps).toBe(1)
    expect(rig.tweening).toBe(false)
  }

  // A request during a tween queues and starts when the tween ends: the
  // second tween does not move the camera before the first is over, and its
  // own 0.5 s runs in full after it.
  const queued = createCameraRig(overview, SEED)
  queued.tweenTo(street, 1000)
  queued.update(400) // mid first tween
  const midway = queued.pose.position
  expect(midway[0]).toBeGreaterThan(overview.position[0])
  expect(midway[0]).toBeLessThan(street.position[0])
  queued.tweenTo(vehicle, 500) // queued, not started
  queued.update(600) // the first tween ends here; the second has elapsed 0
  expect(queued.pose.position).toEqual(street.position)
  expect(queued.tweening).toBe(true)
  queued.update(250) // the second tween, half of its 0.5 s
  const half = queued.pose.position
  expect(half[0]).toBeGreaterThan(vehicle.position[0])
  expect(half[0]).toBeLessThan(street.position[0])
  queued.update(250) // the second tween ends
  expect(queued.pose.position).toEqual(vehicle.position)
  expect(queued.tweening).toBe(false)

  // A request while idle starts at once.
  const idle = createCameraRig(overview, SEED)
  idle.tweenTo(street, 1000)
  idle.update(500)
  expect(idle.pose.position[0]).toBeGreaterThan(overview.position[0])
})
