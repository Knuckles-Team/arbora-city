// spec: CITY-CAPTURE-R002.1
import { describe, it, expect } from 'vitest'
import { loadCameras } from '../../../e2e/capture/browser'

describe('four named cameras with valid fields', () => {
  it('loads exactly four cameras with the stated names', () => {
    const cameras = loadCameras()
    expect(cameras).toHaveLength(4)
    expect(cameras.map((c) => c.name).sort()).toEqual(['dense-core', 'skyline', 'suburban-street', 'waterfront-canal'])
  })

  it('keeps every field a finite number', () => {
    for (const camera of loadCameras()) {
      for (const key of ['x', 'y', 'z'] as const) {
        expect(Number.isFinite(camera.position[key]), `${camera.name}.position.${key}`).toBe(true)
        expect(Number.isFinite(camera.target[key]), `${camera.name}.target.${key}`).toBe(true)
      }
      expect(Number.isFinite(camera.fov), `${camera.name}.fov`).toBe(true)
      expect(Number.isFinite(camera.aspect), `${camera.name}.aspect`).toBe(true)
    }
  })

  it('uses a field of view between 20 and 90 degrees', () => {
    for (const camera of loadCameras()) {
      expect(camera.fov).toBeGreaterThanOrEqual(20)
      expect(camera.fov).toBeLessThanOrEqual(90)
    }
  })

  it('uses 16/9 aspect for each camera', () => {
    for (const camera of loadCameras()) {
      expect(camera.aspect).toBeCloseTo(1.7778, 3)
    }
  })
})
