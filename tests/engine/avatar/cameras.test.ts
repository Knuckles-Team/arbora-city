/**
 * @file cameras.test.ts
 * @description CITY-AVATAR-R010.4: the cinematic machine's three edges hold
 * and its three illegal pairs raise, a run plays through its keys at their
 * durations, any input mid-path stops it, reduced motion refuses Play, and a
 * path past the 16-key cap refuses. CITY-AVATAR-R010.1: the planning
 * camera's zoom, tilt and coast clamps hold and its pan runs at half the
 * camera height per second. CITY-AVATAR-R010.2: the street camera's wall
 * pulls the camera in and the clear cast eases it back, and FirstPerson
 * puts the camera at the eye. CITY-AVATAR-R010.3: each vehicle class uses
 * its arm length, the camera input toggles the cockpit at the driver seat,
 * follow attaches to a data bus, and the anchor lags by the 0.25 s time
 * constant. CITY-AVATAR-R010.5: the rig selects each mode's camera, tweens
 * mode changes onto the live camera pose, and the cinematic pose overrides.
 */
// spec: CITY-AVATAR-R010.4
// spec: CITY-AVATAR-R010.1
// spec: CITY-AVATAR-R010.2
// spec: CITY-AVATAR-R010.3
// spec: CITY-AVATAR-R010.5
import { expect, it } from 'vitest'
import {
  CINEMATIC_PATH_TOO_LONG,
  CinematicMachine,
  IllegalCinematicTransition,
  MAX_CINEMATIC_KEYS,
  REDUCED_MOTION,
  type CinematicKey,
} from '../../../src/engine/avatar/cameras/cinematic'
// spec: CITY-AVATAR-R010.1
import { PlanningCamera } from '../../../src/engine/avatar/cameras/planning'
// spec: CITY-AVATAR-R010.2
import { StreetCamera } from '../../../src/engine/avatar/cameras/street'
// spec: CITY-AVATAR-R010.3
import {
  ChaseCamera,
  type ChaseVehicle,
  type ChaseVehicleKind,
} from '../../../src/engine/avatar/cameras/chase'
// spec: CITY-AVATAR-R010.5
import {
  createCameraRig,
  type CameraPose,
  type CameraSource,
  type ChaseTarget,
} from '../../../src/engine/avatar/cameraRig'
import type { AvatarMode } from '../../../src/engine/avatar/mode'
import { islandShoreDistance } from '../../../src/engine/core/worldgen'

// The vitest fixture world seed: the seed the shipped world was generated
// under, named here so the planning camera's coast clamps read the fixture world.
const SEED = 20261120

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

/** Rotates `v` by `q` (q * v * q inverse); the test reads the camera's forward off it. */
function rotate(out: number[], q: readonly number[], v: readonly number[]): void {
  const [qx, qy, qz, qw] = q
  const [vx, vy, vz] = v
  // t = 2 * cross(q.xyz, v)
  const tx = 2 * (qy * vz - qz * vy)
  const ty = 2 * (qz * vx - qx * vz)
  const tz = 2 * (qx * vy - qy * vx)
  out[0] = vx + qw * tx + (qy * tz - qz * ty)
  out[1] = vy + qw * ty + (qz * tx - qx * tz)
  out[2] = vz + qw * tz + (qx * ty - qy * tx)
}

it('planning_limits', () => {
  // Zoom clamps at 40 and 2000 m.
  const camera = new PlanningCamera(SEED)
  expect(camera.distanceM).toBe(120)
  camera.zoomBy(-10_000)
  expect(camera.distanceM).toBe(40)
  camera.zoomBy(100_000)
  expect(camera.distanceM).toBe(2000)

  // Tilt clamps at 30 and 80 degrees; the yaw wraps at 360.
  camera.orbitBy(0, -10)
  expect(camera.tiltDeg).toBeCloseTo(30, 10)
  camera.orbitBy(0, 10)
  expect(camera.tiltDeg).toBeCloseTo(80, 10)
  camera.orbitBy(Math.PI * 2 + 0.25, 0)
  expect(camera.yawRad).toBeCloseTo(0.25, 10)

  // A one-second pan at the current height moves the target 0.5 times the
  // height per second, per axis: 0.5 * 120 m * sin 45 at the start state.
  const pan = new PlanningCamera(SEED)
  pan.pan(1000, 1, 0)
  expect(pan.targetX).toBeCloseTo(0.5 * 120 * Math.sin(Math.PI / 4), 10)
  expect(pan.targetZ).toBe(0)

  // The target clamps to the coast: panning far offshore stops at the coast,
  // never past it — islandShoreDistance stays at or above 0.
  const far = new PlanningCamera(SEED)
  far.zoomBy(1880)
  expect(far.distanceM).toBe(2000)
  for (let i = 0; i < 20; i += 1) far.pan(1000, 1, 0)
  expect(islandShoreDistance(far.targetX, far.targetZ, SEED)).toBeGreaterThanOrEqual(0)
  expect(far.targetX).toBeGreaterThan(0)

  // The pose: the target plus the distance along the yaw and tilt, and the
  // orientation looking at the target. At the start state — 120 m, 45
  // degrees, yaw 0 over (0, 0) — the camera sits at (d cos 45, d sin 45, 0).
  const fresh = new PlanningCamera(SEED)
  const pose = fresh.pose
  expect(pose.position[0]).toBeCloseTo(120 * Math.cos(Math.PI / 4), 10)
  expect(pose.position[1]).toBeCloseTo(120 * Math.sin(Math.PI / 4), 10)
  expect(pose.position[2]).toBeCloseTo(0, 10)
  // The forward — the camera's -Z — points from the eye at the target.
  const forward = [0, 0, 0]
  rotate(forward, pose.quaternion, [0, 0, -1])
  const eyeLength = Math.hypot(pose.position[0], pose.position[1], pose.position[2])
  expect(forward[0]).toBeCloseTo(-pose.position[0] / eyeLength, 10)
  expect(forward[1]).toBeCloseTo(-pose.position[1] / eyeLength, 10)
  expect(forward[2]).toBeCloseTo(-pose.position[2] / eyeLength, 10)
})

it('street_pull_in', () => {
  // A wall 2 m behind the avatar: the cast answers the sphere centre's
  // travel before contact — the surface at 2 m minus the 0.2 m radius.
  let wall = true
  const cast = (_origin: readonly number[], _dir: readonly number[], radius: number): number | null =>
    wall ? 2 - radius : null
  const camera = new StreetCamera({ cast })
  const avatar = { x: 0, z: 0, yawRad: 0 }

  // The wall pulls the camera in to 1.8 m: behind the avatar at yaw 0,
  // 1.6 m up, looking at the point 1.5 m above the feet.
  camera.update(16, avatar, 'Street')
  expect(camera.distanceM).toBe(1.8)
  expect(camera.pose.position[0]).toBeCloseTo(-1.8, 10)
  expect(camera.pose.position[1]).toBeCloseTo(1.6, 10)
  expect(camera.pose.position[2]).toBeCloseTo(0, 10)
  const forward = [0, 0, 0]
  rotate(forward, camera.pose.quaternion, [0, 0, -1])
  const look = [-camera.pose.position[0], 1.5 - camera.pose.position[1], -camera.pose.position[2]]
  const lookLength = Math.hypot(look[0], look[1], look[2])
  expect(forward[0]).toBeCloseTo(look[0] / lookLength, 10)
  expect(forward[1]).toBeCloseTo(look[1] / lookLength, 10)
  expect(forward[2]).toBeCloseTo(look[2] / lookLength, 10)

  // Clearing the wall eases back to 4.5 m over 0.3 s ease-in-out: halfway
  // at 150 ms, whole at 300 ms.
  wall = false
  camera.update(150, avatar, 'Street')
  expect(camera.distanceM).toBeCloseTo(1.8 + (4.5 - 1.8) * 0.5, 10)
  camera.update(150, avatar, 'Street')
  expect(camera.distanceM).toBeCloseTo(4.5, 10)

  // A hit overrides any ease at once: the wall back at 2 m pulls to 1.8 m
  // in a single frame.
  wall = true
  camera.update(16, avatar, 'Street')
  expect(camera.distanceM).toBe(1.8)

  // FirstPerson puts the camera at the eye — 1.6 m above the feet —
  // looking along the facing: yaw 0 looks down +x.
  camera.update(16, avatar, 'FirstPerson')
  expect(camera.pose.position[0]).toBeCloseTo(0, 10)
  expect(camera.pose.position[1]).toBeCloseTo(1.6, 10)
  expect(camera.pose.position[2]).toBeCloseTo(0, 10)
  rotate(forward, camera.pose.quaternion, [0, 0, -1])
  expect(forward[0]).toBeCloseTo(1, 10)
  expect(forward[1]).toBeCloseTo(0, 10)
  expect(forward[2]).toBeCloseTo(0, 10)
})

it('chase_arm_lengths_and_cockpit', () => {
  // The data bus: a map of entity id to vehicle record; the provider seam
  // answers from it, so a data-driven vehicle attaches like any vehicle.
  const vehicles = new Map<string, ChaseVehicle>()
  const bus = (id: string): ChaseVehicle | undefined => vehicles.get(id)

  // Each class uses its arm length, and the camera sits a quarter of the
  // arm above the anchor: behind along the facing, yaw 0 looks down +x.
  const arms: ReadonlyArray<readonly [ChaseVehicleKind, number]> = [
    ['car', 6],
    ['boat', 10],
    ['plane', 18],
    ['heli', 14],
  ]
  for (const [kind, arm] of arms) {
    vehicles.set('v', { x: 10, y: 2, z: -4, yawRad: 0, kind })
    const camera = new ChaseCamera({ bus })
    camera.follow('v')
    camera.update(16) // the first update snaps the anchor to the vehicle
    expect(camera.distanceM).toBe(arm)
    expect(camera.pose.position[0]).toBeCloseTo(10 - arm, 10)
    expect(camera.pose.position[1]).toBeCloseTo(2 + arm / 4, 10)
    expect(camera.pose.position[2]).toBeCloseTo(-4, 10)
  }

  // follow attaches to a data bus: 'bus-7' is a bus carried purely as
  // data, a car-class vehicle the arm tracks.
  vehicles.set('bus-7', { x: 0, y: 0, z: 0, yawRad: 0, kind: 'car' })
  const chase = new ChaseCamera({ bus })
  expect(chase.followedId).toBeNull()
  chase.follow('bus-7')
  expect(chase.followedId).toBe('bus-7')
  chase.update(16)
  expect(chase.pose.position[0]).toBeCloseTo(-6, 10)

  // The anchor lags by the 0.25 s time constant: the vehicle teleports to
  // x = 100 and one 250 ms update closes 1 - e^-1 of the gap, so the
  // camera sits 6 m behind the lagged anchor.
  vehicles.set('bus-7', { x: 100, y: 0, z: 0, yawRad: 0, kind: 'car' })
  chase.update(250)
  const lagged = 100 * (1 - Math.exp(-1))
  expect(chase.pose.position[0]).toBeCloseTo(lagged - 6, 10)

  // The camera input toggles the cockpit at the driver seat — 0.5 m
  // forward, 0.35 m left (yaw 0: left is -z), 1.2 m up — looking along
  // the facing, rigid; toggling back returns the arm at the lagged anchor.
  chase.toggleCockpit()
  expect(chase.cockpit).toBe(true)
  expect(chase.pose.position[0]).toBeCloseTo(100.5, 10)
  expect(chase.pose.position[1]).toBeCloseTo(1.2, 10)
  expect(chase.pose.position[2]).toBeCloseTo(-0.35, 10)
  const forward = [0, 0, 0]
  rotate(forward, chase.pose.quaternion, [0, 0, -1])
  expect(forward[0]).toBeCloseTo(1, 10)
  expect(forward[1]).toBeCloseTo(0, 10)
  expect(forward[2]).toBeCloseTo(0, 10)
  chase.toggleCockpit()
  expect(chase.cockpit).toBe(false)
  expect(chase.pose.position[0]).toBeCloseTo(lagged - 6, 10)

  // The sphere cast clamps the arm each frame: a wall 2 m behind pulls the
  // car's 6 m arm to 1.8 m, and clearing it releases the arm.
  vehicles.set('w', { x: 0, y: 0, z: 0, yawRad: 0, kind: 'car' })
  let wall = false
  const pulled = new ChaseCamera({
    bus,
    cast: (_origin, _dir, radius) => (wall ? 2 - radius : null),
  })
  pulled.follow('w')
  wall = true
  pulled.update(16)
  expect(pulled.distanceM).toBe(1.8)
  expect(pulled.pose.position[0]).toBeCloseTo(-1.8, 10)
  wall = false
  pulled.update(16)
  expect(pulled.distanceM).toBe(6)

  // Without a followed vehicle, or with one the bus does not answer,
  // update moves nothing.
  const idle = new ChaseCamera({ bus })
  expect(idle.followedId).toBeNull()
  idle.update(16)
  expect(idle.pose.position[0]).toBe(0)
  idle.follow('nope')
  idle.update(16)
  expect(idle.pose.position[0]).toBe(0)
})

it('rig_selects_by_mode', () => {
  // The source: a small world the rig reads each frame.
  let mode: AvatarMode = 'Overview'
  const avatar = { x: 0, z: 0, yawRad: 0 }
  let vehicleTarget: ChaseTarget | undefined = undefined
  let cinematicPose: CameraPose | null = null
  const source: CameraSource = {
    mode: () => mode,
    avatar: () => avatar,
    vehicle: () => vehicleTarget,
    cinematic: () => cinematicPose,
  }
  const rig = createCameraRig(poseAt(0), SEED, undefined, source)

  // Overview selects the planning camera: its start state — 120 m, 45
  // degrees, yaw 0 over (0, 0) — lands at once on the first update.
  rig.update(16)
  expect(rig.tweening).toBe(false)
  expect(rig.pose.position[0]).toBeCloseTo(120 * Math.cos(Math.PI / 4), 10)
  expect(rig.pose.position[1]).toBeCloseTo(120 * Math.sin(Math.PI / 4), 10)
  expect(rig.pose.position[2]).toBeCloseTo(0, 10)

  // Street tweens over 1.0 s and lands on the street camera: 4.5 m behind
  // the avatar at yaw 0, 1.6 m up.
  mode = 'Street'
  rig.update(16)
  expect(rig.tweening).toBe(true)
  rig.update(492) // 508 ms in: mid-tween, between the two cameras
  expect(rig.tweening).toBe(true)
  expect(rig.pose.position[0]).toBeGreaterThan(-4.5)
  expect(rig.pose.position[0]).toBeLessThan(120 * Math.cos(Math.PI / 4))
  rig.update(500) // past 1000 ms in total
  expect(rig.tweening).toBe(false)
  expect(rig.pose.position[0]).toBeCloseTo(-4.5, 10)
  expect(rig.pose.position[1]).toBeCloseTo(1.6, 10)
  expect(rig.pose.position[2]).toBeCloseTo(0, 10)

  // FirstPerson tweens over 0.5 s to the eye: 1.6 m up at the avatar.
  mode = 'FirstPerson'
  rig.update(16)
  rig.update(500)
  expect(rig.tweening).toBe(false)
  expect(rig.pose.position[0]).toBeCloseTo(0, 10)
  expect(rig.pose.position[1]).toBeCloseTo(1.6, 10)

  // Vehicle tweens over 0.8 s to the chase camera: the car's 6 m arm, a
  // quarter of the arm up, over the vehicle at (10, 0, 0).
  vehicleTarget = { entityId: 'v1', pose: { x: 10, y: 0, z: 0, yawRad: 0, kind: 'car' } }
  mode = 'Vehicle'
  rig.update(16)
  rig.update(800)
  expect(rig.tweening).toBe(false)
  expect(rig.pose.position[0]).toBeCloseTo(4, 10)
  expect(rig.pose.position[1]).toBeCloseTo(1.5, 10)

  // A cinematic pose overrides at once, and clearing it follows at once.
  cinematicPose = { position: [50, 20, 50], quaternion: [0, 0, 0, 1] }
  rig.update(16)
  expect(rig.pose.position[0]).toBeCloseTo(50, 10)
  expect(rig.pose.position[1]).toBeCloseTo(20, 10)
  expect(rig.tweening).toBe(false)
  cinematicPose = null
  rig.update(16)
  expect(rig.pose.position[0]).toBeCloseTo(4, 10)

  // Interior fades: out over 0.3 s, the scene swaps under a dark screen,
  // in over 0.3 s; the pose holds through Interior. Exiting fades back to
  // the FirstPerson eye.
  mode = 'Interior'
  rig.update(16)
  expect(rig.tweening).toBe(true)
  rig.update(150)
  expect(rig.fade).toBeGreaterThan(0)
  expect(rig.fade).toBeLessThan(1)
  rig.update(160) // 326 ms in: swapped, fading in
  expect(rig.fade).toBeGreaterThan(0)
  expect(rig.fade).toBeLessThan(1)
  rig.update(300) // past 600 ms in total
  expect(rig.fade).toBe(1)
  expect(rig.tweening).toBe(false)
  mode = 'FirstPerson'
  rig.update(16)
  rig.update(600)
  expect(rig.tweening).toBe(false)
  expect(rig.fade).toBe(1)
  expect(rig.pose.position[1]).toBeCloseTo(1.6, 10)

  // The tween's target re-reads the live camera: the avatar teleports
  // mid-tween and the tween still lands on the camera — no pop at the end.
  avatar.x = 100
  mode = 'Street'
  rig.update(16)
  rig.update(500)
  expect(rig.tweening).toBe(false)
  expect(rig.pose.position[0]).toBeCloseTo(95.5, 10)
})