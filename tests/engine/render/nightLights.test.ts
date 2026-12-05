/**
 * @file nightLights.test.ts
 * @description CITY-RENDER-R002.5: night streets use clustered lights.
 * 3000 lamps keep 1024 lights on `webgpu` and 8 on `webgl2`; tier `low`
 * keeps 0 dynamic lights; lights are off at noon.
 */
// spec: CITY-RENDER-R002.5
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import {
  DYNAMIC_LIGHT_LIMIT,
  registerNightLight,
  resetNightLights,
  selectNightLights,
  setNightClock,
  TILED_LIGHT_LIMIT,
  TILE_PIXELS,
  updateNightLights,
  type NightLight,
} from '../../../src/engine/render/nightLights'

/** The clock at 12:00 and at 22:00, in seconds since midnight. */
const NOON = 12 * 3600
const NIGHT = 22 * 3600

/** 3000 lamps on a spiral around the camera, each at a distinct distance. */
const lampsOf = (count: number): NightLight[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `lamp-${i}`,
    position: [Math.cos(i * 0.7) * (10 + i * 0.5), 2, Math.sin(i * 0.7) * (10 + i * 0.5)],
    kind: 'lamp' as const,
  }))

const distSq = (light: NightLight, camera: readonly [number, number, number]): number => {
  const dx = light.position[0] - camera[0]
  const dy = light.position[1] - camera[1]
  const dz = light.position[2] - camera[2]
  return dx * dx + dy * dy + dz * dz
}

describe('night lights', () => {
  // spec: CITY-RENDER-R002.5
  it('tiled_on_webgpu_nearest_eight_on_webgl2', () => {
    expect(TILE_PIXELS).toBe(32)
    expect(TILED_LIGHT_LIMIT).toBe(1024)
    expect(DYNAMIC_LIGHT_LIMIT).toBe(8)

    const lamps = lampsOf(3000)
    const camera: [number, number, number] = [0, 0, 0]

    // 3000 lamps keep 1024 lights on webgpu, nearest first; the tiled node
    // carries them, so the webgpu path keeps no light-pool decals.
    const webgpu = selectNightLights(lamps, camera, NIGHT, 'webgpu', 'high')
    expect(webgpu.off).toBe(false)
    expect(webgpu.lights).toHaveLength(1024)
    expect(webgpu.decals).toHaveLength(0)
    // nearest first: the selection is exactly the 1024 lamps nearest the camera
    const nearest = [...lamps].sort((a, b) => distSq(a, camera) - distSq(b, camera))
    expect(webgpu.lights.map((l) => l.id)).toEqual(nearest.slice(0, 1024).map((l) => l.id))

    // ... and 8 on webgl2, every other lamp showing an emissive head and a
    // projected light-pool decal.
    const webgl2 = selectNightLights(lamps, camera, NIGHT, 'webgl2', 'high')
    expect(webgl2.lights).toHaveLength(8)
    expect(webgl2.lights.map((l) => l.id)).toEqual(nearest.slice(0, 8).map((l) => l.id))
    expect(webgl2.decals).toHaveLength(3000 - 8)

    // tier low keeps 0 dynamic lights on both backends: the decal path.
    for (const backend of ['webgpu', 'webgl2'] as const) {
      const low = selectNightLights(lamps, camera, NIGHT, backend, 'low')
      expect(low.off).toBe(false)
      expect(low.lights).toHaveLength(0)
      expect(low.decals).toHaveLength(3000)
    }

    // lights are off at noon: the light cycle of R002.2 holds them.
    const noon = selectNightLights(lamps, camera, NOON, 'webgpu', 'high')
    expect(noon.off).toBe(true)
    expect(noon.lights).toHaveLength(0)
    expect(noon.decals).toHaveLength(0)

    // The frame-loop entry: the registered lamps and the clock of the light cycle.
    resetNightLights()
    for (const lamp of lamps) registerNightLight(lamp)
    const cam = new THREE.PerspectiveCamera(60, 1, 0.1, 1000)
    cam.position.set(0, 0, 0)
    setNightClock(NIGHT)
    const live = updateNightLights(cam, 'webgl2', 'high')
    expect(live.lights).toHaveLength(8)
    setNightClock(NOON)
    const day = updateNightLights(cam, 'webgpu', 'high')
    expect(day.off).toBe(true)
    expect(day.lights).toHaveLength(0)
    resetNightLights()
  })
})