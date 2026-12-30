// spec: CITY-PERF-R012.3
/**
 * @file impostors.test.ts
 * @description CITY-PERF-R012.3 — far-field impostors: beyond the loaded
 * chunks, out to 3000 m, each district draws as impostors. One instanced
 * draw per building class draws every far building; an 8 by 8 view atlas
 * of 128 px per view bakes at run time into one 1024 px square render
 * target per class on first need. 500 far buildings of 3 classes give 3
 * draws; a building at 3100 m draws nothing; the atlases bake once.
 */
import { describe, expect, it } from 'vitest'
import { ATLAS_PX, ATLAS_VIEW_PX, ATLAS_VIEWS, FAR_REACH_M, update, type FarBuilding } from '../../../src/engine/core/render3d/impostors'

/** 500 far buildings of 3 classes, standing between 800 and 3100 m. */
function farField(): FarBuilding[] {
  const buildings: FarBuilding[] = []
  for (let i = 0; i < 500; i++) {
    const angle = (i / 500) * Math.PI * 2
    const dist = 800 + ((i * 37) % 2300)
    buildings.push({ class: `class-${i % 3}`, x: Math.cos(angle) * dist, z: Math.sin(angle) * dist })
  }
  return buildings
}

describe('CITY-PERF-R012.3 far-field impostors', () => {
  // spec: CITY-PERF-R012.3
  it('one_draw_per_class_out_to_3000_m', () => {
    // The atlas shape: 8 by 8 views of 128 px in one 1024 px square.
    expect(ATLAS_VIEWS).toBe(8)
    expect(ATLAS_VIEW_PX).toBe(128)
    expect(ATLAS_PX).toBe(1024)
    // The far reach: out to 3000 m.
    expect(FAR_REACH_M).toBe(3000)

    const buildings = farField()
    const baked = new Set<string>()
    const first = update({ x: 0, z: 0 }, buildings, baked)

    // One instanced draw per class: the 3 classes each draw their far
    // buildings within 3000 m, and no class draws twice.
    expect(first.draws).toHaveLength(3)
    expect(new Set(first.draws.map((d) => d.class)).size).toBe(3)
    const drawn = first.draws.reduce((sum, d) => sum + d.instances, 0)
    const withinReach = buildings.filter((b) => b.x * b.x + b.z * b.z <= FAR_REACH_M * FAR_REACH_M).length
    expect(drawn).toBe(withinReach)
    expect(drawn).toBeLessThan(500)

    // A building at 3100 m draws nothing: beyond the reach.
    const beyond = update({ x: 0, z: 0 }, [{ class: 'a', x: 3100, z: 0 }], new Set(['a']))
    expect(beyond.draws).toHaveLength(0)

    // The atlases bake once: the first frame bakes the 3 classes, and the
    // next frame — with the baked record filled — bakes nothing more.
    expect([...first.bake].sort()).toEqual(['class-0', 'class-1', 'class-2'])
    for (const c of first.bake) baked.add(c)
    const second = update({ x: 0, z: 0 }, buildings, baked)
    expect(second.bake).toHaveLength(0)
    expect(second.draws).toHaveLength(3)
  })
})