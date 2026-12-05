/**
 * @file frames.test.ts
 * @description CITY-ARCH-R002: large positions are addresses, never float32
 * vertex data. An Earth-sized body with an anchor near the antimeridian and
 * centimetre offsets: forward then inverse returns the input within 1 mm at
 * the antimeridian and 3 other anchors; no float32 vertex receives a
 * coordinate above 10000 m; the float32 spacing computed with `Math.fround`
 * at 2000, 10000, 20000 and 100000 m equals 0.12, 0.98, 1.95 and 7.8 mm.
 */
// spec: CITY-ARCH-R002
import { describe, expect, it } from 'vitest'
import {
  float32Spacing,
  frameTable,
  localToWorld,
  originInSystem,
  worldToLocal,
  type Frame,
  type WorldPosition,
} from '../../../src/engine/arch/frames'

/** Earth's equatorial radius in metres. */
const EARTH_RADIUS = 6378137

const FRAMES: readonly Frame[] = [
  // The system root is the Earth's centre; the body frame is inertial at the origin.
  { system: 'earth', id: 'earth', parent: null, origin: [0, 0, 0] },
  // Near the antimeridian: half a metre off the 180° meridian on the equator.
  { system: 'earth', id: 'site-antimeridian', parent: 'earth', origin: [-EARTH_RADIUS + 0.5, 0, 0] },
  { system: 'earth', id: 'site-meridian', parent: 'earth', origin: [EARTH_RADIUS, 0, 0] },
  { system: 'earth', id: 'site-east', parent: 'earth', origin: [0, EARTH_RADIUS, 0] },
  { system: 'earth', id: 'site-west', parent: 'earth', origin: [0, -EARTH_RADIUS, 0] },
  // A room inside the antimeridian site: its origin walks the parent chain.
  { system: 'earth', id: 'room', parent: 'site-antimeridian', origin: [1.2, -0.4, 0.1] },
]

/** The centimetre offsets of the fixture. */
const OFFSET: WorldPosition = [0.01, -0.02, 0.005]

describe('frame addresses', () => {
  // spec: CITY-ARCH-R002
  it('antimeridian_centimetre_offsets_round_trip', () => {
    const frames = frameTable(FRAMES)

    // The origin of a nested frame walks its parent chain to the system root.
    const roomOrigin = originInSystem(frames, { system: 'earth', frame: 'room' })
    expect(roomOrigin[0]).toBeCloseTo(-6378135.3, 5)
    expect(roomOrigin[1]).toBeCloseTo(-0.4, 9)
    expect(roomOrigin[2]).toBeCloseTo(0.1, 9)
    expect(() => originInSystem(frames, { system: 'earth', frame: 'nope' })).toThrow()
    const cyclic = frameTable([
      { system: 's', id: 'a', parent: 'b', origin: [0, 0, 0] },
      { system: 's', id: 'b', parent: 'a', origin: [0, 0, 0] },
    ])
    expect(() => originInSystem(cyclic, { system: 's', frame: 'a' })).toThrow()

    // The antimeridian anchor and 3 others: forward then inverse within 1 mm.
    for (const frame of ['site-antimeridian', 'site-meridian', 'site-east', 'site-west']) {
      const address = { system: 'earth', frame }
      const anchor = originInSystem(frames, address)
      const point: WorldPosition = [anchor[0] + OFFSET[0], anchor[1] + OFFSET[1], anchor[2] + OFFSET[2]]

      // Forward: the absolute position becomes centimetre metres within the frame.
      const local = worldToLocal(frames, address, point)
      for (let i = 0; i < 3; i++) expect(Math.abs(local[i] - OFFSET[i])).toBeLessThan(1e-6)

      // The renderer quantises the local offset to float32 for the vertex buffer.
      const vertex = local.map(Math.fround) as WorldPosition
      // Inverse: back to the absolute position, within 1 mm of the input.
      const back = localToWorld(frames, address, vertex)
      for (let i = 0; i < 3; i++) expect(Math.abs(back[i] - point[i])).toBeLessThan(0.001)

      // No float32 vertex receives a coordinate above 10000 m: the scene stays
      // within 10 km of the anchor, while the absolute coordinate is Earth-scale.
      for (const d of [-10000, -1, 0, 1, 10000]) {
        const near: WorldPosition = [anchor[0] + d, anchor[1], anchor[2]]
        const nearLocal = worldToLocal(frames, address, near)
        for (const v of nearLocal) expect(Math.abs(Math.fround(v))).toBeLessThanOrEqual(10000)
      }
      // The absolute coordinate of the same point would far exceed the bound.
      expect(Math.abs(point[0]) + Math.abs(point[1]) + Math.abs(point[2])).toBeGreaterThan(10000)
    }

    // The float32 spacing facts, computed with Math.fround: the exact ulp of
    // each magnitude, and the row's millimetre readings 0.12, 0.98, 1.95, 7.8.
    const magnitudes = [2000, 10000, 20000, 100000]
    const spacingMetres = magnitudes.map(float32Spacing)
    expect(spacingMetres).toEqual([2 ** -13, 2 ** -10, 2 ** -9, 2 ** -7])
    const stated = [0.12, 0.98, 1.95, 7.8]
    spacingMetres.forEach((s, i) => expect(Math.abs(s * 1000 - stated[i])).toBeLessThanOrEqual(0.05))
  })
})