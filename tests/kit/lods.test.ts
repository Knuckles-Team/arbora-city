/**
 * @file lods.test.ts
 * @description CITY-KIT-R022.2 and R022.5: the simplifier makes LOD1 and LOD2 within budget.
 */
// spec: CITY-KIT-R022.2
// spec: CITY-KIT-R022.5
import { NodeIO } from '@gltf-transform/core'
import { MeshoptSimplifier } from 'meshoptimizer'
import { describe, expect, it } from 'vitest'
import { KitBuildMachine } from '../../kit/buildMachine.mjs'
import { buildLods } from '../../kit/lod.mjs'
import { kitStyle } from '../../src/engine/kit/style'
import { gridGlb } from '../support/glb'

const style = kitStyle as unknown as Parameters<typeof buildLods>[2]
const tris = (n: number) => 2 * n * n

describe('CITY-KIT-R022.2 simplifier', () => {
  it('simplifier_meets_each_budget_with_the_lowest_error', async () => {
    // a bumpy 40x40 grid: 3200 triangles in the building-small category (budgets 3000, 1000, 250)
    const glb = await gridGlb('fx', 40, { bump: 0.02 })
    const family = { id: 'fx', category: 'building-small' }
    const { glb: out, report } = await buildLods(glb, family, style)
    expect(report.map((r) => r.level)).toEqual([1, 2])
    const doc = await new NodeIO().readBinary(out)
    for (const r of report) {
      const node = doc.getRoot().listNodes().find((n) => n.getName() === `fx.lod${r.level}`)!
      const t = node.getMesh()!.listPrimitives().reduce((a, p) => a + p.getIndices()!.getCount() / 3, 0)
      expect(t).toBe(r.triangles)
      expect(t).toBeLessThanOrEqual(r.budget)
      // normals and vertex colours follow the kept vertices
      const prim = node.getMesh()!.listPrimitives()[0]
      expect(prim.getAttribute('COLOR_0')!.getCount()).toBe(prim.getAttribute('POSITION')!.getCount())
      expect(prim.getAttribute('NORMAL')!.getCount()).toBe(prim.getAttribute('POSITION')!.getCount())
    }
    expect(doc.getRoot().getExtras().lodDistancesM).toEqual([0, 120, 300])
    // the recorded error is the first step that met the budget: the step before it did not
    await MeshoptSimplifier.ready
    const src = doc.getRoot().listNodes().find((n) => n.getName() === 'fx.lod0')!.getMesh()!.listPrimitives()[0]
    const idx = Uint32Array.from(src.getIndices()!.getArray()!)
    const pos = src.getAttribute('POSITION')!.getArray() as Float32Array
    for (const r of report) {
      const prev = Math.round((r.error - style.lod.errorStep) * 1e6) / 1e6
      if (prev >= style.lod.startError) {
        const [o] = MeshoptSimplifier.simplify(idx, pos, 3, r.budget * 3, prev, ['LockBorder'])
        expect(o.length / 3).toBeGreaterThan(r.budget)
      }
    }
  })

  it('road_tile_border_vertices_keep_their_positions', async () => {
    const glb = await gridGlb('road', 9)
    const { glb: out } = await buildLods(glb, { id: 'road', category: 'road' }, style)
    const doc = await new NodeIO().readBinary(out)
    const border = (name: string) => {
      const p = doc.getRoot().listNodes().find((n) => n.getName() === name)!.getMesh()!.listPrimitives()[0].getAttribute('POSITION')!.getArray() as Float32Array
      const set = new Set<string>()
      for (let i = 0; i < p.length; i += 3) if (p[i] === 0 || p[i] === 1 || p[i + 1] === 0 || p[i + 1] === 1) set.add(`${p[i]},${p[i + 1]}`)
      return set
    }
    const b0 = border('road.lod0')
    expect(b0.size).toBe(36)
    for (const key of border('road.lod1')) expect(b0.has(key)).toBe(true)
  })

  it('interior_families_ship_one_extra_level', async () => {
    const { report } = await buildLods(await gridGlb('in', 20, { bump: 0.02 }), { id: 'in', category: 'interior' }, style)
    expect(report.map((r) => r.level)).toEqual([1])
  })

  it('unreachable_budget_fails_with_the_family', async () => {
    // 50000 triangles, flat, with a locked border of 632 vertices: a prop's LOD2 cap of 40 cannot be met
    const glb = await gridGlb('big', 158)
    expect(tris(158)).toBeGreaterThanOrEqual(49000)
    const machine = new KitBuildMachine()
    machine.send('Start')
    const err = await buildLods(glb, { id: 'big', category: 'prop' }, style, machine).catch((e) => e)
    expect(err.code).toBe('LOD_BUDGET_UNREACHED')
    expect(err.detail).toMatchObject({ family: 'big', lod: 1, budget: 120, error: 0.08 })
    expect(machine.state).toBe('Failed')
    expect(machine.failure).toMatchObject({ code: 'LOD_BUDGET_UNREACHED', family: 'big' })
  })
})
