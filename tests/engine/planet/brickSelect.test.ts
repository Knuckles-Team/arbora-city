// spec: CITY-PLANET-R020.4
/**
 * @file brickSelect.test.ts
 * @description CITY-PLANET-R020.4: screen error decides every split and merge. A cell of
 * 1.6 pixels splits and one of 1.2 keeps its state; 600 frames of a 1 percent camera sway
 * change no brick; the same view at twice the height selects one level more. The fixture is
 * an Earth-sized tree with the camera on the +x face axis: a level-12 cell straddling the y
 * and z zero planes sits at a coverage the camera distance pins exactly.
 */
import { describe, expect, it } from 'vitest'
import { DEFAULT_SEED, mulberry32 } from '../../../src/engine/core/prng'
import { children, decode, encode } from '../../../src/engine/planet/brickKey'
import { LEAF_CELL_M, planetScale } from '../../../src/engine/planet/planetScale'
import {
  FAST_CROSS_PER_S,
  FAST_SPLIT_PX,
  MERGE_PX,
  SPLIT_PX,
  selectBricks,
  type SelectCamera,
  type SelectTarget,
} from '../../../src/engine/planet/brickSelect'

/** Earth's equatorial radius in metres: the tree the selection walks. */
const EARTH_RADIUS_M = 6378137
/** The vertical field of view: 60 degrees. */
const FOV_RAD = Math.PI / 3
/** The render target the fixture measures against: 8 by 4 pixels. */
const TARGET: SelectTarget = { width: 8, height: 4 }
const SCALE = planetScale(EARTH_RADIUS_M, LEAF_CELL_M)

/** The measured brick: a level-12 cell on the +x face, straddling the zero planes. */
const LEVEL = 12
const BRICK_X = 4095
const BRICK_Y = 2047
const BRICK_Z = 2047
/** The cell edge of the measured brick: rootEdge / 2^12, exact. */
const EDGE = SCALE.rootEdgeM / 2 ** LEVEL

/**
 * The camera distance that puts the measured brick at `pixels` of coverage. The camera sits
 * on the +x axis outside the face, so the cell's nearest point is the face point the camera
 * looks straight at and the coverage is exactly edge * focal / distance.
 */
function distanceFor(pixels: number): number {
  const focal = TARGET.height / (2 * Math.tan(FOV_RAD / 2))
  return (EDGE * focal) / pixels
}

function cameraAt(pixels: number): SelectCamera {
  return {
    position: [SCALE.rootEdgeM / 2 + distanceFor(pixels), 0, 0],
    fovRad: FOV_RAD,
    scale: SCALE,
  }
}

/** The camera of the sway run: the base distance scaled by 1 percent. */
function cameraSwaying(factor: number): SelectCamera {
  return {
    position: [SCALE.rootEdgeM / 2 + distanceFor(1.2) * factor, 0, 0],
    fovRad: FOV_RAD,
    scale: SCALE,
  }
}

describe('brick selection', () => {
  // spec: CITY-PLANET-R020.4
  it('split_merge_and_hysteresis', () => {
    // The thresholds and the speed rule the row states.
    expect(SPLIT_PX).toBe(1.5)
    expect(MERGE_PX).toBe(1)
    expect(FAST_SPLIT_PX).toBe(3)
    expect(FAST_CROSS_PER_S).toBe(1)

    const brickKey = encode(LEVEL, BRICK_X, BRICK_Y, BRICK_Z)
    const brickKids = children(brickKey)
    expect(brickKids).toHaveLength(8)

    // A cell of 1.6 pixels splits: the brick is not in the frontier and its eight children are.
    const sel16 = selectBricks(cameraAt(1.6), TARGET)
    expect(sel16.split).toContain(brickKey)
    expect(sel16.bricks).not.toContain(brickKey)
    for (const kid of brickKids) expect(sel16.bricks).toContain(kid)

    // One of 1.2 keeps its state. Cold, the brick draws itself. Carried from the 1.6-pixel
    // selection, the split holds through the gap: the merge waits for 1.0. In the other
    // direction a solid brick at 1.2 splits once the view grows to 1.6.
    const sel12 = selectBricks(cameraAt(1.2), TARGET)
    expect(sel12.bricks).toContain(brickKey)
    expect(sel12.split).not.toContain(brickKey)
    const carried = selectBricks(cameraAt(1.2), TARGET, sel16)
    expect(carried.split).toContain(brickKey)
    expect(carried.bricks).not.toContain(brickKey)
    for (const kid of brickKids) expect(carried.bricks).toContain(kid)
    const grown = selectBricks(cameraAt(1.6), TARGET, sel12)
    expect(grown.split).toContain(brickKey)
    for (const kid of brickKids) expect(grown.bricks).toContain(kid)

    // Below the gap the split merges: at 0.9 pixels the children close and the brick draws.
    const merged = selectBricks(cameraAt(0.9), TARGET, sel16)
    expect(merged.bricks).toContain(brickKey)
    expect(merged.split).not.toContain(brickKey)
    for (const kid of brickKids) expect(merged.bricks).not.toContain(kid)

    // 600 frames of a 1 percent camera sway change no brick. The run starts at the sway
    // extreme, the frame of the greatest coverage, so every crossing of 1.5 has happened
    // before the first frame and the gap locks it: a split brick stays above 1.0 and a
    // solid brick never passes 1.5 again.
    const rng = mulberry32(DEFAULT_SEED)
    const first = selectBricks(cameraSwaying(0.99), TARGET)
    const firstSorted = [...first.bricks].sort()
    expect(firstSorted.length).toBeGreaterThan(0)
    let selection = first
    for (let frame = 0; frame < 600; frame++) {
      const factor = frame === 0 ? 0.99 : 1 + 0.01 * (rng() * 2 - 1)
      selection = selectBricks(cameraSwaying(factor), TARGET, selection)
      expect([...selection.bricks].sort()).toEqual(firstSorted)
    }

    // The same view at twice the height selects one level more. The measured brick is at
    // 1.2, so its doubled coverage passes 1.5 and its eight children take its place. Across
    // the whole frontier a cell whose coverage passes 0.75 splits -- its children take the
    // frontier at the coverage their parent had -- and a cell at or below 0.75 stays and
    // doubles into the band. The test computes the coverage of every frontier cell from the
    // row's own formula: cellEdge * height / (2 * nearestDistance * tan(fovRad / 2)).
    const camera12 = cameraAt(1.2)
    const doubled = selectBricks(camera12, { width: TARGET.width, height: TARGET.height * 2 })
    expect(doubled.bricks).not.toContain(brickKey)
    for (const kid of brickKids) expect(doubled.bricks).toContain(kid)
    const focal = TARGET.height / (2 * Math.tan(FOV_RAD / 2))
    const expected: string[] = []
    for (const key of sel12.bricks) {
      const ref = decode(key)
      const edge = SCALE.rootEdgeM / 2 ** ref.level
      const near = [
        clampAxis(camera12.position[0], ref.x * edge - SCALE.rootEdgeM / 2, (ref.x + 1) * edge - SCALE.rootEdgeM / 2),
        clampAxis(camera12.position[1], ref.y * edge - SCALE.rootEdgeM / 2, (ref.y + 1) * edge - SCALE.rootEdgeM / 2),
        clampAxis(camera12.position[2], ref.z * edge - SCALE.rootEdgeM / 2, (ref.z + 1) * edge - SCALE.rootEdgeM / 2),
      ]
      const away = Math.sqrt(
        (camera12.position[0] - near[0]) ** 2 + (camera12.position[1] - near[1]) ** 2 + (camera12.position[2] - near[2]) ** 2,
      )
      const coverage = (edge * focal) / away
      if (coverage > 0.75) expected.push(...children(key))
      else expected.push(key)
    }
    expect([...doubled.bricks].sort()).toEqual([...expected].sort())
  }, 120_000)
})

/** Clamp a camera coordinate into one cell face, the test's own copy of the nearest-point rule. */
function clampAxis(value: number, lo: number, hi: number): number {
  return value < lo ? lo : value > hi ? hi : value
}