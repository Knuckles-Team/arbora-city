/**
 * @file cameraPage.ts
 * @description The page side of the camera hot-path proof (CITY-AVATAR-R010.6):
 * the seed-42 city from `generateWorld` is the building-box source, the real
 * `AvatarController` (CITY-AVATAR-R001) drives the real camera rig
 * (CITY-AVATAR-R010.5) through every edge of the mode machine with the avatar
 * beside a building wall, and every captured frame's rig pose is checked
 * against every building box. The production `setCameraMode` action
 * (CITY-AVATAR-R007) and the render-loop rig wiring are rows of their own and
 * are not landed; until they do, this harness drives the same seam they will —
 * the mode machine feeding `cameraRig.update` — so the proof holds against the
 * modules the wiring rows consume. No renderer: the proof is the pose
 * arithmetic against the world data.
 */
// spec: CITY-AVATAR-R010.6
import { generateWorld, inRotatedRect, type WorldPlacement } from '../../src/engine/core/worldgen'
import { createAvatarController } from '../../src/engine/avatar/controller'
import { createCameraRig, type CameraPose, type CameraSource } from '../../src/engine/avatar/cameraRig'
import type { ChaseVehicle } from '../../src/engine/avatar/cameras/chase'
import type { AvatarEvent, AvatarMode } from '../../src/engine/avatar/mode'

/** The demo seed the row mounts. */
export const SEED = 42
/** The frame step the proof runs at: 60 Hz. */
export const FRAME_MS = 1000 / 60
/** How far the avatar stands outside the chosen building's wall, in metres. */
const WALL_OFFSET_M = 1.5
/** The street camera's geometry the rig builds (CITY-AVATAR-R010.2). */
const STREET_DISTANCE_M = 4.5
const CAMERA_HEIGHT_M = 1.6
/** The car arm the rig builds (CITY-AVATAR-R010.3): 6 m, a quarter of it up. */
const CAR_ARM_M = 6
/** The planning camera's start eye (CITY-AVATAR-R010.1): 120 m out, 45 degrees of tilt, yaw 0, over (0, 0). */
const PLANNING_EYE: [number, number, number] = [
  120 * Math.cos((45 * Math.PI) / 180),
  120 * Math.sin((45 * Math.PI) / 180),
  0,
]
/** A path sample every quarter metre; containment is checked per sample. */
const PATH_STEP_M = 0.25
/** Boxes shrink by this much so a surface touch never reads as inside. */
const SURFACE_EPSILON_M = 1e-6
/** The grid cell of the box index, in metres. */
const CELL_M = 16
/** How many buildings the placement scan walks before it refuses. */
const MAX_SCANNED_BUILDINGS = 80
/** Frames per leg: every tween (1.0 s) and fade (0.6 s) finishes inside it. */
const LEG_FRAMES = 150
/** The opening Overview hold: the first update adopts the planning camera. */
const SETTLE_FRAMES = 30

interface Box {
  readonly id: string
  readonly x: number
  readonly z: number
  readonly w: number
  readonly d: number
  readonly h: number
  readonly yaw: number
}

interface LegRecord {
  readonly event: AvatarEvent
  readonly from: AvatarMode
  readonly to: AvatarMode
  readonly movedM: number
}

interface Violation {
  readonly frame: number
  readonly mode: AvatarMode
  readonly position: [number, number, number]
  readonly box: string
}

export interface CameraRunResult {
  readonly seed: number
  readonly frameCount: number
  /** The mode runs in order: one entry per contiguous stretch of a mode. */
  readonly modeRuns: { mode: AvatarMode; frames: number }[]
  readonly legs: LegRecord[]
  readonly violations: Violation[]
  readonly placement: {
    readonly buildingId: string
    readonly wallOffsetM: number
    readonly vehicleWallDistanceM: number
    readonly avatar: { x: number; z: number; yawRad: number }
    readonly vehicle: ChaseVehicle
  }
}

/** The 2D distance from a point to a rotated rectangle's edge, 0 when inside. */
function pointRectDistanceM(px: number, pz: number, b: Box): number {
  const cos = Math.cos(b.yaw)
  const sin = Math.sin(b.yaw)
  const ux = px - b.x
  const uz = pz - b.z
  const localU = ux * cos + uz * -sin
  const localV = ux * sin + uz * cos
  const du = Math.max(Math.abs(localU) - b.w / 2, 0)
  const dv = Math.max(Math.abs(localV) - b.d / 2, 0)
  return Math.hypot(du, dv)
}

/** The box index: every box registered in the grid cells its rotated AABB spans. */
function buildBoxGrid(boxes: readonly Box[]): Map<string, number[]> {
  const grid = new Map<string, number[]>()
  boxes.forEach((b, index) => {
    const cos = Math.abs(Math.cos(b.yaw))
    const sin = Math.abs(Math.sin(b.yaw))
    const hw = (b.w * cos + b.d * sin) / 2
    const hd = (b.w * sin + b.d * cos) / 2
    for (let cz = Math.floor((b.z - hd) / CELL_M); cz <= Math.floor((b.z + hd) / CELL_M); cz += 1) {
      for (let cx = Math.floor((b.x - hw) / CELL_M); cx <= Math.floor((b.x + hw) / CELL_M); cx += 1) {
        const key = `${cx},${cz}`
        const cell = grid.get(key)
        if (cell === undefined) grid.set(key, [index])
        else cell.push(index)
      }
    }
  })
  return grid
}

/** The closest point on a road segment to a point, and the segment's unit direction. */
function nearestOnSegment(
  px: number,
  pz: number,
  a: WorldPlacement,
): { x: number; z: number; dirX: number; dirZ: number; lengthM: number } {
  const dx = (a.x2 ?? a.x) - (a.x1 ?? a.x)
  const dz = (a.z2 ?? a.z) - (a.z1 ?? a.z)
  const lengthSq = dx * dx + dz * dz
  const t = lengthSq === 0 ? 0 : Math.max(0, Math.min(1, ((px - (a.x1 ?? a.x)) * dx + (pz - (a.z1 ?? a.z)) * dz) / lengthSq))
  const cx = (a.x1 ?? a.x) + dx * t
  const cz = (a.z1 ?? a.z) + dz * t
  const length = Math.sqrt(lengthSq)
  return { x: cx, z: cz, dirX: length === 0 ? 1 : dx / length, dirZ: length === 0 ? 0 : dz / length, lengthM: length }
}

/** Runs the whole proof in the page and answers with the result. */
export async function runCameraProof(): Promise<CameraRunResult> {
  const world = generateWorld(SEED)
  const boxes: Box[] = world.placements
    .filter((p) => p.kind === 'building')
    .map((p): Box => ({ id: p.id, x: p.x, z: p.z, w: p.w, d: p.d, h: p.h, yaw: p.yaw ?? 0 }))
  const roads = world.placements.filter((p) => p.kind === 'road')
  const grid = buildBoxGrid(boxes)

  /** True when a camera position sits inside any building box: the row's refusal. */
  const insideAny = (x: number, y: number, z: number): string | null => {
    if (y <= 0) return null
    const cell = grid.get(`${Math.floor(x / CELL_M)},${Math.floor(z / CELL_M)}`)
    if (cell === undefined) return null
    for (const index of cell) {
      const b = boxes[index]
      if (y >= b.h) continue
      if (inRotatedRect(x, z, b.x, b.z, b.w - 2 * SURFACE_EPSILON_M, b.d - 2 * SURFACE_EPSILON_M, b.yaw)) return b.id
    }
    return null
  }

  /** Every sample of the straight path a tween walks stays out of the boxes. */
  const pathClear = (a: [number, number, number], b: [number, number, number]): boolean => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const steps = Math.max(1, Math.ceil(length / PATH_STEP_M))
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps
      if (insideAny(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t) !== null) return false
    }
    return true
  }

  // The candidate walls: every building, every face, both tangents, walked
  // nearest-first from the planning eye's ground projection so the descending
  // tween legs stay short. The first candidate whose whole camera schedule is
  // clear wins — the placement the suite runs, deterministic under the seed.
  interface Candidate {
    building: Box
    avatar: { x: number; z: number; yawRad: number }
    streetEye: [number, number, number]
    firstPersonEye: [number, number, number]
    vehicle: ChaseVehicle
    chaseEye: [number, number, number]
  }
  const scanOrder = boxes
    .map((_, index) => index)
    .sort((a, b) => {
      const da = (boxes[a].x - PLANNING_EYE[0]) ** 2 + (boxes[a].z - PLANNING_EYE[2]) ** 2
      const db = (boxes[b].x - PLANNING_EYE[0]) ** 2 + (boxes[b].z - PLANNING_EYE[2]) ** 2
      return da - db || a - b
    })
    .slice(0, MAX_SCANNED_BUILDINGS)
  let chosen: Candidate | null = null
  for (const index of scanOrder) {
    if (chosen !== null) break
    const building = boxes[index]
    for (let face = 0; face < 4; face += 1) {
      // The face normals and tangents in the rectangle's own frame: u along
      // the width, v along the depth (the rotation inRotatedRect uses).
      const normalX = face % 2 === 0 ? Math.cos(building.yaw) : Math.sin(building.yaw)
      const normalZ = face % 2 === 0 ? -Math.sin(building.yaw) : Math.cos(building.yaw)
      const halfAlongNormal = face % 2 === 0 ? building.w / 2 : building.d / 2
      const midX = building.x + normalX * halfAlongNormal
      const midZ = building.z + normalZ * halfAlongNormal
      // The tangent runs along the wall; the avatar faces it, the street
      // camera trails behind it along the wall, never into the box.
      const tangentX = -normalZ
      const tangentZ = normalX
      for (const sign of [1, -1]) {
        const avatarX = midX + normalX * WALL_OFFSET_M
        const avatarZ = midZ + normalZ * WALL_OFFSET_M
        const facingX = tangentX * sign
        const facingZ = tangentZ * sign
        const yawRad = Math.atan2(facingZ, facingX)
        const streetEye: [number, number, number] = [
          avatarX - facingX * STREET_DISTANCE_M,
          CAMERA_HEIGHT_M,
          avatarZ - facingZ * STREET_DISTANCE_M,
        ]
        const firstPersonEye: [number, number, number] = [avatarX, CAMERA_HEIGHT_M, avatarZ]
        // The vehicle waits on the road beside this wall: the nearest point
        // of the nearest road segment, facing along the road, either way.
        let road: { x: number; z: number; dirX: number; dirZ: number } | null = null
        let roadDistanceM = Infinity
        for (const segment of roads) {
          const near = nearestOnSegment(building.x, building.z, segment)
          if (near.lengthM < 12) continue
          const dist = Math.hypot(near.x - building.x, near.z - building.z)
          if (dist < roadDistanceM) {
            roadDistanceM = dist
            road = near
          }
        }
        if (road === null) continue
        for (const driveSign of [1, -1]) {
          const vehicle: ChaseVehicle = {
            x: road.x,
            y: 0,
            z: road.z,
            yawRad: Math.atan2(road.dirZ * driveSign, road.dirX * driveSign),
            kind: 'car',
          }
          const chaseEye: [number, number, number] = [
            road.x - Math.cos(vehicle.yawRad) * CAR_ARM_M,
            CAR_ARM_M / 4,
            road.z - Math.sin(vehicle.yawRad) * CAR_ARM_M,
          ]
          const candidate: Candidate = { building, avatar: { x: avatarX, z: avatarZ, yawRad }, streetEye, firstPersonEye, vehicle, chaseEye }
          // The candidate's own geometry is clear, and every leg's straight
          // path is clear: the fade legs hold or swap between checked points.
          const pointsClear =
            insideAny(avatarX, CAMERA_HEIGHT_M, avatarZ) === null &&
            insideAny(...streetEye) === null &&
            insideAny(...firstPersonEye) === null &&
            insideAny(road.x, 0.5, road.z) === null &&
            insideAny(...chaseEye) === null &&
            insideAny(...PLANNING_EYE) === null
          const pathsClear =
            pathClear(PLANNING_EYE, streetEye) &&
            pathClear(streetEye, firstPersonEye) &&
            pathClear(firstPersonEye, chaseEye) &&
            pathClear(chaseEye, streetEye) &&
            pathClear(streetEye, PLANNING_EYE)
          if (pointsClear && pathsClear) {
            chosen = candidate
            break
          }
        }
        if (chosen !== null) break
      }
    }
  }
  if (chosen === null) throw new Error('NO_CLEAR_PLACEMENT: no wall beside a seed-42 building frames clear')
  const placed: Candidate = chosen

  // The rig over the real mode machine: the source answers with the placed
  // avatar, the waiting car and no cinematic; the rig owns the cameras.
  const controller = createAvatarController()
  const source: CameraSource = {
    mode: (): AvatarMode => controller.mode,
    avatar: (): { x: number; z: number; yawRad: number } => ({ x: placed.avatar.x, z: placed.avatar.z, yawRad: placed.avatar.yawRad }),
    vehicle: () => ({ entityId: 'proof-car', pose: placed.vehicle }),
    cinematic: (): CameraPose | null => null,
  }
  const rig = createCameraRig({ position: [0, 0, 0], quaternion: [0, 0, 0, 1] }, undefined, source)

  // The schedule: every edge of the mode machine the row's modes serve — all
  // ten — each leg run long enough for its tween or fade to finish and the
  // follow to hold.
  const schedule: readonly AvatarEvent[] = [
    'ZoomIn', // Overview -> Street
    'ToggleFirstPerson', // Street -> FirstPerson
    'EnterVehicle', // FirstPerson -> Vehicle
    'ExitVehicle', // Vehicle -> Street
    'EnterVehicle', // Street -> Vehicle
    'ExitVehicle', // Vehicle -> Street
    'EnterBuilding', // Street -> Interior (fade)
    'ExitBuilding', // Interior -> FirstPerson (fade)
    'EnterBuilding', // FirstPerson -> Interior (fade)
    'ExitBuilding', // Interior -> FirstPerson (fade)
    'ToggleFirstPerson', // FirstPerson -> Street
    'ZoomOut', // Street -> Overview
  ]

  const violations: Violation[] = []
  const legs: LegRecord[] = []
  const modeRuns: { mode: AvatarMode; frames: number }[] = []
  let frameCount = 0
  let frameIndex = 0

  const recordFrame = (): void => {
    const mode = controller.mode
    const [x, y, z] = rig.pose.position
    frameCount += 1
    frameIndex += 1
    const inside = insideAny(x, y, z)
    if (inside !== null && violations.length < 20) {
      violations.push({ frame: frameIndex, mode, position: [x, y, z], box: inside })
    }
    const last = modeRuns[modeRuns.length - 1]
    if (last !== undefined && last.mode === mode) last.frames += 1
    else modeRuns.push({ mode, frames: 1 })
  }

  // The opening Overview hold: the first update adopts the planning camera.
  for (let i = 0; i < SETTLE_FRAMES; i += 1) {
    rig.update(FRAME_MS)
    recordFrame()
  }
  let legStart: [number, number, number] = [rig.pose.position[0], rig.pose.position[1], rig.pose.position[2]]
  for (const event of schedule) {
    const from = controller.mode
    controller.send(event)
    for (let i = 0; i < LEG_FRAMES; i += 1) {
      rig.update(FRAME_MS)
      recordFrame()
    }
    const end: [number, number, number] = [rig.pose.position[0], rig.pose.position[1], rig.pose.position[2]]
    legs.push({ event, from, to: controller.mode, movedM: Math.hypot(end[0] - legStart[0], end[1] - legStart[1], end[2] - legStart[2]) })
    legStart = end
  }

  const vehicleWallDistanceM = Math.min(...boxes.map((b) => pointRectDistanceM(placed.vehicle.x, placed.vehicle.z, b)))
  return {
    seed: SEED,
    frameCount,
    modeRuns,
    legs,
    violations,
    placement: {
      buildingId: placed.building.id,
      wallOffsetM: WALL_OFFSET_M,
      vehicleWallDistanceM,
      avatar: placed.avatar,
      vehicle: placed.vehicle,
    },
  }
}
