/**
 * @file coordinates.test.ts
 * @description CITY-PLANET-R002.3: longitude wraps, both poles are reachable and a shared cube-face edge returns
 * equal samples from both faces.
 */
// spec: CITY-PLANET-R002.3
import { describe, expect, it } from 'vitest'
import { FACES, crossFace, faceDirection, fromLatLon, latLon, pathLength, surfaceDistance, wrapLongitude } from '../../../src/engine/planet/coordinates'
import { terrainHeight } from '../../../src/engine/planet/starter-world'

const R = 6_371_000

describe('CITY-PLANET-R002.3 globe topology', () => {
  it('wrap_poles_and_face_edges', () => {
    // a path across the antimeridian keeps its length: 20 degrees of longitude at the equator, going either way
    const east = [fromLatLon(0, (170 * Math.PI) / 180), fromLatLon(0, wrapLongitude((190 * Math.PI) / 180))]
    const west = [fromLatLon(0, (-170 * Math.PI) / 180), fromLatLon(0, (170 * Math.PI) / 180)]
    const expected = R * ((20 * Math.PI) / 180)
    expect(pathLength(east, R)).toBeCloseTo(expected, 3)
    expect(pathLength(west, R)).toBeCloseTo(expected, 3)
    expect(wrapLongitude(Math.PI + 0.1)).toBeCloseTo(-Math.PI + 0.1, 12)
    expect(wrapLongitude(-Math.PI)).toBe(Math.PI)
    expect(wrapLongitude(5 * Math.PI)).toBeCloseTo(Math.PI, 12)

    // both poles are reachable, and the path over a pole is continuous
    const north = fromLatLon(Math.PI / 2, 1.2)
    const south = fromLatLon(-Math.PI / 2, -2)
    expect(latLon(north).latitude).toBeCloseTo(Math.PI / 2, 12)
    expect(latLon(south).latitude).toBeCloseTo(-Math.PI / 2, 12)
    expect(surfaceDistance(north, south, R)).toBeCloseTo(Math.PI * R, 3)
    const over = [fromLatLon(1.5, 0), north, fromLatLon(1.5, Math.PI)]
    expect(pathLength(over, R)).toBeCloseTo(R * 2 * (Math.PI / 2 - 1.5), 3)

    // a shared cube-face edge returns equal samples from both faces
    const phase = 0.7
    let checked = 0
    for (let face = 0; face < FACES.length; face++) {
      for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        for (let k = -4; k <= 4; k++) {
          const t = k / 4
          const u = du !== 0 ? du : t
          const v = dv !== 0 ? dv : t
          // a point just past the edge of this face is the same direction on its neighbour
          const past = crossFace(face, u * 1.000001, v * 1.000001)
          const direct = faceDirection(face, u, v)
          const viaNeighbour = faceDirection(past.face, Math.max(-1, Math.min(1, past.u)), Math.max(-1, Math.min(1, past.v)))
          expect(Math.hypot(direct[0] - viaNeighbour[0], direct[1] - viaNeighbour[1], direct[2] - viaNeighbour[2])).toBeLessThan(1e-5)
          // the nudge moves the direction by 1e-6 of a unit, which the 8 m hills turn into a few centimetres
          expect(Math.abs(terrainHeight(direct as [number, number, number], phase) - terrainHeight(viaNeighbour as [number, number, number], phase))).toBeLessThan(0.05)
          if (past.face !== face) checked++
        }
      }
    }
    expect(checked).toBeGreaterThan(40)
    // a point on its face is unchanged
    expect(crossFace(2, 0.3, -0.4)).toEqual({ face: 2, u: 0.3, v: -0.4 })
  })
})
