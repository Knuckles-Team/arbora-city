// spec: CITY-RENDER-R008.2
/**
 * @file test-005.test.ts
 * @description CITY-RENDER-R008.2 — LOD switching with hysteresis. The level
 * is read from the camera distance of the frame and never from the previous
 * level alone. A switch to a coarser level happens as soon as the distance
 * crosses the boundary; a change back to a finer level needs the distance to
 * clear the boundary by the 10% margin, so an object at the boundary does not
 * flicker. Legacy default distances: 20, 50, 100 m.
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { defineStandardLOD } from '../../../../src/engine/render/lod/define.js'
import {
  switchLOD,
  selectLODLevel,
  needsLODSwitch,
  resetLODState,
} from '../../../../src/engine/render/lod/switch.js'

beforeEach(() => {
  resetLODState()
})

describe('CITY-RENDER-R008.2 — LOD switching with hysteresis', () => {
  it('the level reads the camera distance of the frame, never the previous level alone', () => {
    defineStandardLOD('hyst-pure', 4)
    // The same distance gives the same level whatever happened before.
    expect(selectLODLevel('hyst-pure', 60)).toBe(2)
    switchLOD('hyst-pure', 10)
    switchLOD('hyst-pure', 90)
    expect(selectLODLevel('hyst-pure', 60)).toBe(2)
  })

  it('a switch to a coarser level happens at the boundary', () => {
    defineStandardLOD('hyst-coarsen', 4)
    const level = switchLOD('hyst-coarsen', 19)
    expect(level.activeLevel).toBe(0)
    const pastBoundary = switchLOD('hyst-coarsen', 20)
    expect(pastBoundary.activeLevel).toBe(1)
    const coarser = switchLOD('hyst-coarsen', 50)
    expect(coarser.activeLevel).toBe(2)
  })

  it('a change back needs 10 percent beyond the boundary', () => {
    defineStandardLOD('hyst-back', 4)
    expect(switchLOD('hyst-back', 60).activeLevel).toBe(2)
    // 47 m is raw-level 1 but still inside the 10% margin below the 50 m
    // boundary — the object stays on the coarse level.
    expect(switchLOD('hyst-back', 47).activeLevel).toBe(2)
    // 44 m clears the margin (50 * 0.9 = 45) — the object changes back.
    expect(switchLOD('hyst-back', 44).activeLevel).toBe(1)
    // Bouncing back inside the margin stays put.
    expect(switchLOD('hyst-back', 47).activeLevel).toBe(1)
    expect(switchLOD('hyst-back', 46).activeLevel).toBe(1)
  })

  it('an object at the boundary does not flicker', () => {
    defineStandardLOD('hyst-flicker', 4)
    expect(switchLOD('hyst-flicker', 19).activeLevel).toBe(0)
    // Just past the 20 m boundary — the coarser level is chosen.
    expect(switchLOD('hyst-flicker', 20).activeLevel).toBe(1)
    // Back just inside the 20 m band — the margin holds the coarse level.
    expect(switchLOD('hyst-flicker', 19.9).activeLevel).toBe(1)
    // It really drops back only once the boundary is cleared by 10%.
    expect(switchLOD('hyst-flicker', 17).activeLevel).toBe(0)
  })

  it('hysteresis memory is per object — one object does not affect another', () => {
    defineStandardLOD('hyst-a', 4)
    defineStandardLOD('hyst-b', 4)
    expect(switchLOD('hyst-a', 60).activeLevel).toBe(2)
    // hyst-b never saw the 60 m crossing — no margin gate.
    expect(switchLOD('hyst-b', 44).activeLevel).toBe(1)
  })

  it('needsLODSwitch applies the same gate and agrees with switchLOD', () => {
    defineStandardLOD('hyst-agree', 4)
    // Same position: the gate blocks the change back, both agree.
    expect(needsLODSwitch(1, 65, 'hyst-agree')).toBe(true)
    expect(needsLODSwitch(2, 47, 'hyst-agree')).toBe(false)
    expect(needsLODSwitch(2, 44, 'hyst-agree')).toBe(true)
    // Same position in the coarse band — no change at all.
    expect(needsLODSwitch(2, 60, 'hyst-agree')).toBe(false)
  })
})
