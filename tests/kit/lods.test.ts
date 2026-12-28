/**
 * @file lods.test.ts
 * @description CITY-KIT-R022.2 and R022.5: the simplifier makes LOD1 and LOD2 within budget.
 */
// spec: CITY-KIT-R022.2
// spec: CITY-KIT-R022.5
// spec: CITY-KIT-R005
import { NodeIO, type Node } from '@gltf-transform/core'
import { MeshoptSimplifier } from 'meshoptimizer'
import { describe, expect, it } from 'vitest'
import { KitBuildMachine } from '../../kit/buildMachine.mjs'
import { buildLods } from '../../kit/lod.mjs'
import { kitStyle } from '../../src/engine/kit/style'
import { flatCubesGlb, gridGlb } from '../support/glb'

const style = kitStyle as unknown as Parameters<typeof buildLods>[2]
const tris = (n: number) => 2 * n * n

describe('CITY-KIT-R022.2 simplifier', () => {
  it('simplifier_meets_each_budget_with_the_lowest_error', async () => {
    // a bumpy 40x40 grid: 3200 triangles in the building-small category (budgets 10900, 1150, 290)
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
    // 50000 triangles, flat, with a locked border of 632 vertices: a prop's LOD1 cap of 140 cannot be met
    const glb = await gridGlb('big', 158)
    expect(tris(158)).toBeGreaterThanOrEqual(49000)
    const machine = new KitBuildMachine()
    machine.send('Start')
    const err = await buildLods(glb, { id: 'big', category: 'prop' }, style, machine).catch((e) => e)
    expect(err.code).toBe('LOD_BUDGET_UNREACHED')
    expect(err.detail).toMatchObject({ family: 'big', lod: 1, budget: 140, error: 0.08 })
    expect(machine.state).toBe('Failed')
    expect(machine.failure).toMatchObject({ code: 'LOD_BUDGET_UNREACHED', family: 'big' })
  })
})

describe('CITY-KIT-R022.2 the simplifier sees the part, not the export seams', () => {
  const trianglesOf = async (glb: Uint8Array, name: string) => {
    const doc = await new NodeIO().readBinary(glb)
    return doc.getRoot().listNodes().find((n) => n.getName() === name)!.getMesh()!.listPrimitives().reduce((a, p) => a + p.getIndices()!.getCount() / 3, 0)
  }

  it('flat_shaded_parts_are_simplified_across_their_split_vertices', async () => {
    // 12 cubes of 12 triangles in the prop category (budgets 5600, 140, 60): 144 triangles, every vertex split
    // per face. Without welding by position the simplifier keeps all of them at every error.
    const glb = await flatCubesGlb('cubes', 12)
    expect(await trianglesOf(glb, 'cubes.lod0')).toBe(144)
    const { glb: out, report } = await buildLods(glb, { id: 'cubes', category: 'prop' }, style)
    expect(report[1].triangles).toBeLessThanOrEqual(60)
    expect(await trianglesOf(out, 'cubes.lod2')).toBe(report[1].triangles)
    // the kept corners take the normal of their own side back: every kept triangle faces along its vertex normal
    const doc = await new NodeIO().readBinary(out)
    const prim = doc.getRoot().listNodes().find((n) => n.getName() === 'cubes.lod1')!.getMesh()!.listPrimitives()[0]
    const pos = prim.getAttribute('POSITION')!.getArray() as Float32Array
    const nor = prim.getAttribute('NORMAL')!.getArray() as Float32Array
    const idx = prim.getIndices()!.getArray()!
    for (let i = 0; i < idx.length; i += 3) {
      const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3]
      const u = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]]
      const v = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]]
      const f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
      const dot = f[0] * nor[a] + f[1] * nor[a + 1] + f[2] * nor[a + 2]
      expect(dot).toBeGreaterThan(-1e-6)
    }
  })

  it('zero_area_triangles_do_not_pin_the_mesh', async () => {
    // the bevel of a part thinner than its width leaves degenerate triangles in the export
    const clean = await buildLods(await flatCubesGlb('c', 12), { id: 'c', category: 'prop' }, style)
    const dirty = await buildLods(await flatCubesGlb('c', 12, { degenerate: 6 }), { id: 'c', category: 'prop' }, style)
    expect(dirty.report.map((r) => r.triangles)).toEqual(clean.report.map((r) => r.triangles))
  })

  it('a_level_under_budget_still_falls_when_the_bound_allows', async () => {
    // 3 cubes: 36 triangles, already under every prop level; the levels still fall
    const { report } = await buildLods(await flatCubesGlb('three', 3), { id: 'three', category: 'prop' }, style)
    expect(report[0].triangles).toBeLessThan(36)
    expect(report[1].triangles).toBeLessThan(report[0].triangles)
  })

  it('a_mesh_at_its_floor_keeps_its_level_and_says_so', async () => {
    // one cube: the simplifier cannot take 12 triangles lower without leaving the error bound of 0.08
    const { report } = await buildLods(await flatCubesGlb('one', 1), { id: 'one', category: 'prop' }, style)
    expect(report.map((r) => [r.triangles, r.floor, r.error])).toEqual([[12, true, 0.08], [12, true, 0.08]])
  })
})

describe('CITY-KIT-R005 every family ships its levels', () => {
  it('every_family_has_three_levels_and_distances', async () => {
    const { kitAvailable, builtKit } = await import('../support/builtKit')
    const { readFileSync } = await import('node:fs')
    const { join } = await import('node:path')
    if (!kitAvailable) return
    const { dir, files, report } = await builtKit()
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8')) as { families: { id: string; category: string }[] }
    const categoryOf = new Map(catalog.families.map((f) => [f.id, f.category]))
    expect(files.length).toBeGreaterThan(0)
    let atFloor = 0
    for (const f of files) {
      const id = f.split('/')[1].replace('.glb', '')
      const category = categoryOf.get(id)!
      const doc = await new NodeIO().registerExtensions((await import('@gltf-transform/extensions')).ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': (await import('meshoptimizer')).MeshoptDecoder }).readBinary(readFileSync(join(dir, f)))
      // quantize splits a level's mesh onto child nodes, so the count walks the
      // whole subtree under the level's node, not only its own mesh
      const tri = (n: string) => {
        const root = doc.getRoot().listNodes().find((x) => x.getName() === n)
        if (!root) return undefined
        let t = 0
        const walk = (node: Node): void => {
          const mesh = node.getMesh()
          if (mesh) for (const p of mesh.listPrimitives()) t += p.getIndices()!.getCount() / 3
          for (const c of node.listChildren()) walk(c)
        }
        walk(root)
        return t
      }
      const levels = category === 'interior' ? 2 : 3
      const counts = Array.from({ length: levels }, (_, l) => tri(`${id}.lod${l}`))
      for (const c of counts) expect(c, f).toBeGreaterThan(0)
      // each level falls below the one before it; a level that the simplifier could not take lower
      // within `maxError` equals it and the build report marks it `floor`
      const lod = report.families[id].lod as { level: number; floor?: boolean }[]
      for (let l = 1; l < levels; l++) {
        if (lod[l - 1].floor) {
          atFloor++
          expect(counts[l]!, f).toBe(counts[l - 1])
        } else expect(counts[l]!, f).toBeLessThan(counts[l - 1]!)
      }
      if (category !== 'interior') expect(doc.getRoot().getExtras().lodDistancesM, f).toEqual(kitStyle.lodDistancesM[category])
      if (category === 'interior') expect(tri(`${id}.lod2`), f).toBeUndefined()
    }
    // the floors are few: a mesh already at its simplifier floor is the only exception
    expect(atFloor).toBeLessThanOrEqual(8)
  }, 300_000)
})
