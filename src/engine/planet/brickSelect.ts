// spec: CITY-PLANET-R020.4
/**
 * @file brickSelect.ts
 * @description CITY-PLANET-R020.4: screen error decides every split and merge. A brick splits
 * when its cell covers more than 1.5 pixels of the render target. A split brick merges -- the
 * eight children close and the brick draws itself -- when the parent cell covers less than 1.0
 * pixel. The gap between the two thresholds stops a brick from switching back and forth: a split
 * stays split down to 1.0 and a solid brick stays solid up to 1.5. The projected size uses the
 * nearest point of the brick, the field of view and the target height:
 * `pixels = cellEdge * height / (2 * distance * tan(fovRad / 2))`. Speed scales the need: a brick
 * that crosses the screen faster than 1 target width per second may use 3 pixels, so the split
 * threshold ramps from 1.5 to 3.0 over that speed. No fixed distance ring exists. Eight children
 * open together, after the parent finished its blend; the blend itself belongs to the store and
 * the renderer. This module is the CPU copy of the selection: it serves tests and the session
 * server (the row's Shape), mirrored by one WGSL pass for the GPU scale, and the production
 * frame-loop call is CITY-PLANET-R020.10's planetFrame. The root cube is centred on the body: a
 * cell at level L with integer corner (x, y, z) spans
 * `[x * edge - half, (x + 1) * edge - half]` on every axis, with `edge = rootEdgeM / 2^L` and
 * `half = rootEdgeM / 2`, all in double-precision metres.
 */
import { decode, encode } from './brickKey.js'
import type { PlanetScale } from './planetScale.js'

/** The split threshold: a cell covering more than this many pixels splits. */
export const SPLIT_PX = 1.5
/** The merge threshold: a split brick merges when the parent cell covers less than this. */
export const MERGE_PX = 1.0
/** The split threshold a fast brick may use. */
export const FAST_SPLIT_PX = 3.0
/** The screen speed, in target widths per second, at which the fast threshold applies. */
export const FAST_CROSS_PER_S = 1.0

/**
 * The view the selection reads. The position is in root-cube metres, body-centred, double
 * precision; the scale is the brick-tree scale of the body viewed (CITY-PLANET-R020.1). The
 * velocity is optional: without it no speed scaling applies and every brick uses 1.5 pixels.
 */
export interface SelectCamera {
  /** Camera position in root-cube metres, body-centred. */
  position: readonly [number, number, number]
  /** Vertical field of view in radians. */
  fovRad: number
  /** Camera velocity in metres per second. */
  velocity?: readonly [number, number, number]
  /** The brick-tree scale of the body viewed. */
  scale: PlanetScale
}

/** The render target the selection measures against. */
export interface SelectTarget {
  /** Target width in pixels; the speed rule measures target widths per second. */
  width: number
  /** Target height in pixels; the projection uses the height. */
  height: number
}

/**
 * One selection: the frontier and the bricks that split above it. `bricks` are the keys the
 * frame renders, one per visible cell; `split` are the keys whose children render in their
 * place. Carrying the previous selection into the next call is what keeps the hysteresis: a
 * brick in `split` stays split unless it merges below the gap.
 */
export interface BrickSelection {
  /** The frontier: the keys the frame renders. */
  bricks: string[]
  /** The keys that split this frame. */
  split: string[]
}

/** Clamp a coordinate into one cell face. */
function clampTo(value: number, lo: number, hi: number): number {
  return value < lo ? lo : value > hi ? hi : value
}

/**
 * The selection for one camera and target. The walk starts at the root cube and decides every
 * brick it reaches: a solid brick whose cell covers more than the split threshold opens its
 * eight children together; a split brick whose parent cell covers less than 1.0 pixel merges --
 * the children close and the brick draws itself; everything between the thresholds keeps the
 * state it carried. Without a previous selection every brick starts solid, so the first call
 * descends the tree cold. The deepest level of the body's tree has no children and draws.
 */
export function selectBricks(camera: SelectCamera, target: SelectTarget, previous?: BrickSelection): BrickSelection {
  const { position, fovRad, velocity, scale } = camera
  const half = scale.rootEdgeM / 2
  const focal = target.height / (2 * Math.tan(fovRad / 2))
  const deepest = scale.levels - 1
  // The carried state: the bricks the previous selection split. The lookup key is the cell's
  // own address, not its 128-bit key, so the walk never decodes a key it did not write.
  const wasSplit = new Set<string>()
  const carried = previous !== undefined && previous.split.length > 0
  if (carried) {
    for (const key of previous?.split ?? []) {
      const ref = decode(key)
      wasSplit.add(`${ref.level}:${ref.x},${ref.y},${ref.z}`)
    }
  }
  const bricks: string[] = []
  const split: string[] = []
  // The walk: a stack of cells to decide, the root cube first.
  const stack: Array<[number, number, number, number]> = [[0, 0, 0, 0]]
  while (stack.length > 0) {
    const [level, x, y, z] = stack.pop() as [number, number, number, number]
    const edge = scale.rootEdgeM / 2 ** level
    // The nearest point of the cell to the camera: every axis clamps into the cell.
    const nx = clampTo(position[0], x * edge - half, (x + 1) * edge - half)
    const ny = clampTo(position[1], y * edge - half, (y + 1) * edge - half)
    const nz = clampTo(position[2], z * edge - half, (z + 1) * edge - half)
    const dx = position[0] - nx
    const dy = position[1] - ny
    const dz = position[2] - nz
    const d2 = dx * dx + dy * dy + dz * dz
    const size = edge * focal
    // The coverage is size / distance; every comparison squares it away. A camera inside the
    // cell gives d2 = 0 and an infinite coverage, which splits like any coarse brick.
    let threshold = SPLIT_PX
    if (velocity !== undefined && d2 > 0) {
      // The speed rule: the velocity component across the view ray, in target widths per
      // second, ramps the threshold from 1.5 to 3.0 over 1 target width per second.
      const speed = Math.sqrt(velocity[0] * velocity[0] + velocity[1] * velocity[1] + velocity[2] * velocity[2])
      const radial = Math.abs((velocity[0] * dx + velocity[1] * dy + velocity[2] * dz) / Math.sqrt(d2))
      const across = Math.sqrt(Math.max(0, speed * speed - radial * radial))
      const widths = (across / Math.sqrt(d2)) * (focal / target.width)
      const ramp = Math.min(1, Math.max(0, widths / FAST_CROSS_PER_S))
      threshold = SPLIT_PX + (FAST_SPLIT_PX - SPLIT_PX) * ramp
    }
    const cellSplit = carried && wasSplit.has(`${level}:${x},${y},${z}`)
    if (cellSplit) {
      // The split merges when the parent cell -- this brick -- covers less than 1.0 pixels.
      if (d2 > (size / MERGE_PX) ** 2) {
        bricks.push(encode(level, x, y, z))
      } else if (level < deepest) {
        split.push(encode(level, x, y, z))
        for (let dz2 = 0; dz2 < 2; dz2++) {
          for (let dy2 = 0; dy2 < 2; dy2++) {
            for (let dx2 = 0; dx2 < 2; dx2++) {
              stack.push([level + 1, 2 * x + dx2, 2 * y + dy2, 2 * z + dz2])
            }
          }
        }
      } else {
        // The deepest level has no children to close; the brick draws.
        bricks.push(encode(level, x, y, z))
      }
    } else if (level < deepest && d2 < (size / threshold) ** 2) {
      // The cell covers more than the split threshold: the eight children open together.
      split.push(encode(level, x, y, z))
      for (let dz2 = 0; dz2 < 2; dz2++) {
        for (let dy2 = 0; dy2 < 2; dy2++) {
          for (let dx2 = 0; dx2 < 2; dx2++) {
            stack.push([level + 1, 2 * x + dx2, 2 * y + dy2, 2 * z + dz2])
          }
        }
      }
    } else {
      bricks.push(encode(level, x, y, z))
    }
  }
  return { bricks, split }
}