// spec: CITY-PERF-R016.2
/**
 * @description CITY-PERF-R016.2: dropping the oldest particles costs the dropped count, compaction keeps the order of
 * the live ones, and rain follows time, not frames.
 */
// spec: CITY-PERF-R016.2
import { describe, expect, it } from 'vitest'
import { defineParticleType } from '../../../../src/engine/render/particles/define.js'
import { createParticleSystem } from '../../../../src/engine/render/particles/system.js'
import { PrecipitationManager, PrecipitationType } from '../../../../src/engine/render/precipitation.js'

const at = (x: number) => ({ x, y: 10, z: 0 })

describe('CITY-PERF-R016.2 the particle system drops the oldest cheaply and emits by time', () => {
  // spec: CITY-PERF-R016.2
  it('oldest_drop_keeps_the_cap_and_the_order', () => {
    defineParticleType({ id: 'r16_a', lifetime: 100 })
    const system = createParticleSystem('low')
    system.spawnParticles('r16_a', at(1), 1990)
    system.spawnParticles('r16_a', at(2), 30)
    // 20 of the oldest went: the cap holds, the live count is exact before any update, and the survivors keep their order
    expect(system.liveCount()).toBe(2000)
    const store = system.stores()[0]
    expect(store.count).toBe(2000)
    expect(store.pos[0]).toBeCloseTo(1, 1)
    expect(store.pos[(1969 - 1) * 3]).toBeCloseTo(1, 1)
    expect(store.pos[1970 * 3]).toBeCloseTo(2, 1)
    expect(store.pos[1999 * 3]).toBeCloseTo(2, 1)
    // dropping again keeps going from the new oldest
    system.spawnParticles('r16_a', at(3), 10)
    const again = system.stores()[0]
    expect(again.count).toBe(2000)
    expect(again.pos[1990 * 3]).toBeCloseTo(3, 1)
  })

  // spec: CITY-PERF-R016.2
  it('compaction_removes_the_dead_and_keeps_the_order_of_the_live', () => {
    defineParticleType({ id: 'r16_b', lifetime: 1, gravity: 0, drag: 0, velocityRange: { min: 0, max: 0 } })
    const system = createParticleSystem('mid')
    system.spawnParticles('r16_b', at(1), 3)
    system.updateParticles(0.6)
    system.spawnParticles('r16_b', at(2), 3)
    system.updateParticles(0.6)
    // the first three are past their lifetime; the newer three move to the front in order
    const store = system.stores()[0]
    expect(store.count).toBe(3)
    for (let i = 0; i < 3; i++) expect(store.pos[i * 3]).toBeCloseTo(2, 1)
    expect(system.liveCount()).toBe(3)
  })

  // spec: CITY-PERF-R016.2
  it('rain_follows_time_not_frames', () => {
    const spawned = (frames: number, dt: number): number => {
      let total = 0
      const manager = new PrecipitationManager()
      manager.bindParticles({ spawnParticles: (_type, _origin, count) => ((total += count), count) }, () => ({ x: 0, y: 0, z: 0 }))
      manager.setFalling(PrecipitationType.Rain)
      manager.setRainRate(50)
      for (let i = 0; i < frames; i++) manager.tick(dt)
      return total
    }
    // one second of rain at the reference 60 per second is 3000 particles, however many frames draw it
    expect(spawned(60, 1 / 60)).toBe(3000)
    expect(Math.abs(spawned(150, 1 / 150) - 3000)).toBeLessThanOrEqual(1)
    expect(Math.abs(spawned(30, 1 / 30) - 3000)).toBeLessThanOrEqual(1)
  })
})
