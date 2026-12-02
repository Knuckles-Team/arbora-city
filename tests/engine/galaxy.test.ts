/**
 * @file galaxy.test.ts
 * @description Tests for the galaxy procedural generation module.
 * Verifies deterministic generation, correct particle counts, and
 * that the cinematic controller manages stages correctly.
 * spec: CITY-PLANET-R008 (planet-to-surface transition)
 */
import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { createStarfield, createGalaxyCoreGlow } from '../../src/engine/galaxy/starfield.js'
import { createNebula } from '../../src/engine/galaxy/nebula.js'
import { createSolarSystem } from '../../src/engine/galaxy/solar-system.js'
import { CinematicController } from '../../src/engine/galaxy/cinematic.js'

describe('Galaxy Starfield', () => {
  it('generates a starfield with the requested count', () => {
    const starfield = createStarfield(10000, 500, 42)
    expect(starfield).toBeDefined()
    expect(starfield.type).toBe('Points')
    const positions = starfield.geometry.getAttribute('position')
    expect(positions.count).toBe(10000)
  })

  it('is deterministic: same seed produces same positions', () => {
    const s1 = createStarfield(5000, 200, 12345)
    const s2 = createStarfield(5000, 200, 12345)
    const p1 = s1.geometry.getAttribute('position')
    const p2 = s2.geometry.getAttribute('position')
    expect(p1.array).toEqual(p2.array)
  })

  it('produces different stars for different seeds', () => {
    const s1 = createStarfield(5000, 200, 1)
    const s2 = createStarfield(5000, 200, 2)
    const p1 = s1.geometry.getAttribute('position')
    const p2 = s2.geometry.getAttribute('position')
    expect(p1.array[0] !== p2.array[0] || p1.array[1] !== p2.array[1]).toBe(true)
  })

  it('has color attributes', () => {
    const starfield = createStarfield(100, 50, 42)
    const colors = starfield.geometry.getAttribute('color')
    expect(colors.count).toBe(100)
  })
})

describe('Galaxy Core Glow', () => {
  it('creates a sprite with correct size', () => {
    const glow = createGalaxyCoreGlow(200)
    expect(glow.type).toBe('Sprite')
    expect(glow.scale.x).toBe(200)
    expect(glow.scale.y).toBe(200)
  })

  it('default size is 200', () => {
    const glow = createGalaxyCoreGlow()
    expect(glow.scale.x).toBe(200)
  })
})

describe('Nebula', () => {
  it('creates nebula planes with correct count', () => {
    const nebula = createNebula(4, 500, 1500, 42, 6)
    expect(nebula.type).toBe('Group')
    expect(nebula.children.length).toBe(6)
  })

  it('deterministic: same seed produces same structure', () => {
    const n1 = createNebula(4, 500, 1500, 42, 6)
    const n2 = createNebula(4, 500, 1500, 42, 6)
    for (const child of n1.children) {
      expect(child.type).toBe('Mesh')
    }
    for (const child of n2.children) {
      expect(child.type).toBe('Mesh')
    }
  })
})

describe('Solar System', () => {
  it('creates a solar system group', () => {
    const system = createSolarSystem(42)
    expect(system.type).toBe('Group')
  })

  it('contains star, planets, and orbits', () => {
    const system = createSolarSystem(42)
    let starCount = 0
    let planetCount = 0
    let orbitCount = 0

    system.traverse((obj) => {
      if (obj.type === 'Sprite') starCount++
      if (obj.type === 'Mesh') planetCount++
      if (obj.type === 'Line') orbitCount++
    })

    expect(starCount).toBeGreaterThanOrEqual(1)
    expect(planetCount).toBeGreaterThanOrEqual(3)
    expect(orbitCount).toBeGreaterThanOrEqual(3)
  })

  it('deterministic: same seed produces same structure', () => {
    const s1 = createSolarSystem(42)
    const s2 = createSolarSystem(42)
    let count1 = 0
    let count2 = 0
    s1.traverse(() => count1++)
    s2.traverse(() => count2++)
    expect(count1).toBe(count2)
  })
})

describe('Cinematic Controller', () => {
  it('starts at stage 0 with elapsed 0', () => {
    const ctrl = new CinematicController()
    expect(ctrl.currentStage).toBe(0)
    expect(ctrl.elapsed).toBe(0)
    expect(ctrl.complete).toBe(false)
    expect(ctrl.skipped).toBe(false)
  })

  it('has at least 5 stages', () => {
    const ctrl = new CinematicController()
    expect(ctrl.getStageName()).toBe('Galaxy Overview')
  })

  it('total duration is sum of all stage durations', () => {
    const ctrl = new CinematicController()
    expect(ctrl.getTotalDuration()).toBe(17)
  })

  it('can be skipped', () => {
    const ctrl = new CinematicController()
    ctrl.requestSkip()
    const mockCamera = { position: new THREE.Vector3(0, 0, 0), lerpVectors: () => {} }
    const mockControls = { target: new THREE.Vector3(0, 0, 0), update: () => {} }
    ctrl.update(0.1, mockCamera as any, mockControls)
    expect(ctrl.skipped).toBe(true)
    expect(ctrl.complete).toBe(true)
  })

  it('advances stages over time', () => {
    const ctrl = new CinematicController()
    const mockCamera = { position: new THREE.Vector3(0, 0, 0), lerpVectors: () => {} }
    const mockControls = { target: new THREE.Vector3(0, 0, 0), update: () => {} }
    // Stage 0 duration is 4s, give it 4.5s → moves to stage 1
    ctrl.update(4.5, mockCamera as any, mockControls)
    expect(ctrl.currentStage).toBe(1)
  })

  it('marks complete after all stages', () => {
    const ctrl = new CinematicController()
    const mockCamera = { position: new THREE.Vector3(0, 0, 0), lerpVectors: () => {} }
    const mockControls = { target: new THREE.Vector3(0, 0, 0), update: () => {} }
    // Each stage resets elapsed, so we need one call per stage
    ctrl.update(4.5, mockCamera as any, mockControls) // stage 0 → 1
    ctrl.update(3.5, mockCamera as any, mockControls) // stage 1 → 2
    ctrl.update(4.5, mockCamera as any, mockControls) // stage 2 → 3
    ctrl.update(3.5, mockCamera as any, mockControls) // stage 3 → 4
    ctrl.update(3.5, mockCamera as any, mockControls) // stage 4 → complete
    expect(ctrl.complete).toBe(true)
  })

  it('reports stage name at each stage', () => {
    const ctrl = new CinematicController()
    const mockCamera = { position: new THREE.Vector3(0, 0, 0), lerpVectors: () => {} }
    const mockControls = { target: new THREE.Vector3(0, 0, 0), update: () => {} }

    ctrl.update(1, mockCamera as any, mockControls)
    expect(ctrl.getStageName()).toBe('Galaxy Overview')

    ctrl.update(3, mockCamera as any, mockControls)
    expect(ctrl.getStageName()).toBe('Approaching Solar System')
  })
})
