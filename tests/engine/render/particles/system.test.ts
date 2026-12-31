// Test for CITY-RENDER-R009.1, R009.2 and R009.4: the particle system
// spec: CITY-RENDER-R009.1
// spec: CITY-RENDER-R009.2
// spec: CITY-RENDER-R009.4
import { describe, expect, it } from 'vitest'
import { defineParticleType } from '../../../../src/engine/render/particles/define.js'
import { COLLISION_RANGE_M, TIER_CAPS, createParticleSystem } from '../../../../src/engine/render/particles/system.js'

const origin = { x: 0, y: 10, z: 0 }

describe('CITY-RENDER-R009.1 spawn within the tier cap', () => {
  it('caps_per_tier_and_drops_the_oldest_of_the_same_type', () => {
    expect(TIER_CAPS).toEqual({ low: 2000, mid: 8000, high: 20000 })
    defineParticleType({ id: 'sys_a', lifetime: 100, spawnCount: 1 })
    defineParticleType({ id: 'sys_b', lifetime: 100 })
    const low = createParticleSystem('low')
    expect(low.spawnParticles('sys_a', origin, 1500)).toBe(1500)
    expect(low.spawnParticles('sys_b', origin, 500)).toBe(500)
    // a full system: another 100 of `sys_a` drops its 100 oldest, the live count stays at the cap
    expect(low.spawnParticles('sys_a', origin, 100)).toBe(100)
    expect(low.liveCount()).toBe(2000)
    const a = low.stores().find((s) => s.def.id === 'sys_a')!
    expect(a.count).toBe(1500)
    // a type with nothing to drop cannot make room in a full system
    defineParticleType({ id: 'sys_c' })
    expect(low.spawnParticles('sys_c', origin, 10)).toBe(0)
    expect(low.liveCount()).toBe(2000)
  })

  it('a_seed_repeats_the_spread', () => {
    defineParticleType({ id: 'sys_seed', velocityRange: { min: 1, max: 5 } })
    const run = (seed: number) => {
      const s = createParticleSystem('mid', seed)
      s.spawnParticles('sys_seed', origin, 20)
      return Array.from(s.stores()[0].vel.subarray(0, 60))
    }
    expect(run(7)).toEqual(run(7))
    expect(run(7)).not.toEqual(run(8))
  })
})

describe('CITY-RENDER-R009.2 update, fade, shrink and die', () => {
  it('alpha_size_and_compaction', () => {
    defineParticleType({ id: 'sys_life', lifetime: 2, startSize: 1, endSize: 0.2, gravity: 0, drag: 0, velocityRange: { min: 0, max: 0 } })
    const s = createParticleSystem('mid')
    s.spawnParticles('sys_life', origin, 3)
    s.updateParticles(1)
    const st = s.stores()[0]
    // half way through the life: alpha 0.5, size midway
    expect(st.color[3]).toBeCloseTo(0.5, 5)
    expect(st.size[0]).toBeCloseTo(0.6, 5)
    // a second later every particle has reached its lifetime and is gone in the same tick
    s.updateParticles(1)
    expect(s.liveCount()).toBe(0)
    expect(s.stores()).toHaveLength(0)
  })

  it('gravity_and_drag_move_particles', () => {
    defineParticleType({ id: 'sys_fall', lifetime: 10, gravity: 10, drag: 0, velocityRange: { min: 0, max: 0 } })
    const s = createParticleSystem('mid')
    s.spawnParticles('sys_fall', origin, 1)
    const y0 = s.stores()[0].pos[1]
    s.updateParticles(1)
    expect(s.stores()[0].pos[1]).toBeLessThan(y0 - 9)
  })
})

describe('CITY-RENDER-R009.4 collisions', () => {
  it('ground_and_colliders_with_die_bounce_slide_and_range', () => {
    const base = { lifetime: 10, gravity: 0, drag: 0, velocityRange: { min: 1, max: 1 } }
    defineParticleType({ id: 'sys_die', ...base, onCollide: 'die' })
    defineParticleType({ id: 'sys_bounce', ...base, onCollide: 'bounce' })
    defineParticleType({ id: 'sys_slide', ...base, onCollide: 'slide' })
    const s = createParticleSystem('mid')
    const camera = { x: 0, y: 0, z: 0 }
    for (const id of ['sys_die', 'sys_bounce', 'sys_slide']) s.spawnParticles(id, { x: 0, y: -0.5, z: 0 }, 1)
    s.updateParticles(0.01, camera)
    const hits = s.takeCollisions()
    expect(hits.map((h) => h.typeId).sort()).toEqual(['sys_bounce', 'sys_die', 'sys_slide'])
    expect(hits[0].position.y).toBe(0)
    expect(s.stores().map((x) => x.def.id).sort()).toEqual(['sys_bounce', 'sys_slide'])
    const bounce = s.stores().find((x) => x.def.id === 'sys_bounce')!
    expect(bounce.vel[1]).toBeGreaterThanOrEqual(0)
    // a collider box stops a particle inside it
    const boxed = createParticleSystem('mid')
    boxed.addCollider({ min: { x: -1, y: 5, z: -1 }, max: { x: 1, y: 8, z: 1 } })
    boxed.spawnParticles('sys_die', { x: 0, y: 6, z: 0 }, 1)
    boxed.updateParticles(0.001, camera)
    expect(boxed.takeCollisions()[0].position.y).toBe(8)
    // beyond 50 m from the camera nothing is tested
    const far = createParticleSystem('mid')
    far.spawnParticles('sys_die', { x: 0, y: -0.5, z: COLLISION_RANGE_M + 10 }, 1)
    far.updateParticles(0.01, camera)
    expect(far.takeCollisions()).toEqual([])
    expect(far.liveCount()).toBe(1)
  })
})
