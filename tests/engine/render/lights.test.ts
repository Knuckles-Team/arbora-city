/**
 * @file lights.test.ts
 * @description CITY-RENDER-R005.1: the light registry holds global, ambient
 * and point lights. Global intensity clamps to 8; an ambient of 1.2 clamps to
 * 1; adding a duplicate ID replaces it; removing an unknown ID refuses
 * LIGHT_NOT_FOUND; toggleAll(false) hides 100 lights and toggleAll(true)
 * restores their colours.
 */
// spec: CITY-RENDER-R005.1
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import {
  AMBIENT_DAY_INTENSITY,
  AMBIENT_MAX_INTENSITY,
  AMBIENT_NIGHT_INTENSITY,
  GLOBAL_DAY_INTENSITY,
  GLOBAL_MAX_INTENSITY,
  LightNotFound,
  LightRegistry,
} from '../../../src/engine/render/lights'

const countOf = (scene: THREE.Scene, kind: new (...args: never[]) => THREE.Object3D): number =>
  scene.children.filter((child) => child instanceof kind).length

describe('the light registry', () => {
  // spec: CITY-RENDER-R005.1
  it('registry_ranges_ids_and_toggle', () => {
    const registry = new LightRegistry()

    // The ranges the row states: global 0 to 8 starting at 3.0 by day,
    // ambient 0 to 1 starting at 0.35 by day and 0.08 by night.
    expect(GLOBAL_MAX_INTENSITY).toBe(8)
    expect(GLOBAL_DAY_INTENSITY).toBe(3.0)
    expect(AMBIENT_MAX_INTENSITY).toBe(1)
    expect(AMBIENT_DAY_INTENSITY).toBe(0.35)
    expect(AMBIENT_NIGHT_INTENSITY).toBe(0.08)
    expect(registry.global().intensity).toBe(3.0)
    expect(registry.ambient().intensity).toBe(0.35)

    // Global intensity clamps to 8.
    registry.setGlobal('#fff6e0', 12)
    expect(registry.global().intensity).toBe(8)
    registry.setGlobal('#fff6e0', -1)
    expect(registry.global().intensity).toBe(0)

    // An ambient of 1.2 clamps to 1.
    registry.setAmbient('#bcd4ff', 1.2)
    expect(registry.ambient().intensity).toBe(1)
    registry.setAmbient('#bcd4ff', -0.5)
    expect(registry.ambient().intensity).toBe(0)

    // Adding a duplicate ID replaces the light.
    registry.addPoint('lamp-1', [1, 2, 3], '#aabbcc', 1.5, 12)
    registry.addPoint('lamp-1', [4, 5, 6], '#ddeeff', 2, 14)
    expect(registry.points()).toHaveLength(1)
    expect(registry.point('lamp-1')).toMatchObject({ id: 'lamp-1', position: [4, 5, 6], colour: '#ddeeff', intensity: 2, range: 14 })

    // Removing an unknown ID refuses LIGHT_NOT_FOUND, as do setColor and
    // setIntensity on one.
    for (const act of [
      () => registry.removePoint('ghost'),
      () => registry.setColor('ghost', '#ffffff'),
      () => registry.setIntensity('ghost', 1),
    ]) {
      let refused: unknown = null
      try {
        act()
      } catch (err) {
        refused = err
      }
      expect(refused).toBeInstanceOf(LightNotFound)
      expect((refused as LightNotFound).code).toBe('LIGHT_NOT_FOUND')
    }

    // setColor and setIntensity change one light by ID.
    registry.setColor('lamp-1', '#aabbcc')
    registry.setIntensity('lamp-1', 3)
    expect(registry.point('lamp-1')).toMatchObject({ colour: '#aabbcc', intensity: 3 })

    // toggleAll(false) hides 100 lights and toggleAll(true) restores their
    // colours: the settings survive the blackout.
    for (let i = 0; i < 100; i++) {
      registry.addPoint(`blk-${i}`, [i, 0, 0], `#${(0x100000 + i).toString(16)}`, 1, 10)
    }
    expect(registry.points()).toHaveLength(101)
    const before = registry.points().map((point) => point.colour)

    const scene = new THREE.Scene()
    registry.toggleAll(false)
    expect(registry.blackout()).toBe(true)
    registry.apply(scene)
    // Hidden: the scene holds the global and the ambient light, no points.
    expect(countOf(scene, THREE.DirectionalLight)).toBe(1)
    expect(countOf(scene, THREE.HemisphereLight)).toBe(1)
    expect(countOf(scene, THREE.PointLight)).toBe(0)

    registry.toggleAll(true)
    expect(registry.blackout()).toBe(false)
    expect(registry.points().map((point) => point.colour)).toEqual(before)
    registry.apply(scene)
    expect(countOf(scene, THREE.PointLight)).toBe(101)
    // The colours are restored: every point light carries its own colour.
    const points = scene.children.filter((child): child is THREE.PointLight => child instanceof THREE.PointLight)
    expect(points.map((light) => light.color.getHexString())).toContain('aabbcc')
    expect(points.every((light, index) => light.color.getHexString() === registry.points()[index].colour.slice(1))).toBe(true)
  })
})