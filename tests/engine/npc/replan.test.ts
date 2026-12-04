/**
 * @file replan.test.ts
 * @description CITY-NPC-R015: active paths re-plan when a chunk's navmesh changes.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { bindCrowd, boundCrowd } from '../../../src/engine/core/crowd'
import { createHierRouter, hierRoute, portalBetween } from '../../../src/engine/core/hierRoute'
import { buildNavmesh, installTile, isNavTileFailure } from '../../../src/engine/core/navmesh'
import { WalkRegistry, bindReplan, onNavmeshChanged } from '../../../src/engine/npc/replan'
import { createNavWorld, type NavWorld } from '../../../src/engine/nav/recast/navWorld'
import { chunkIdOf, type NavBox, type NavVec3 } from '../../../src/engine/nav/types'
import { chunk, ring } from '../../support/navFixtures'
import { startRecast } from '../../support/recast'

const worlds: NavWorld[] = []
afterEach(() => {
  bindReplan(null)
  bindCrowd(null)
  hierRoute.bind(null)
  while (worlds.length) worlds.pop()!.dispose()
})

const build = (input: ReturnType<typeof chunk>) => {
  const built = buildNavmesh(input, { cache: null, limits: { crowdAgents: 2000, navTileBuildMs: 1e9 } })
  if (isNavTileFailure(built)) throw new Error(`tile failed: ${built.reason}`)
  return built
}

/** A wall across chunk 0 from x = 100 to 200 at z = 128, with a gap at z in 128..140 to the east end. */
const wallWithGap: NavBox[] = [{ min: [0, 0, 120], max: [230, 4, 124] }]

describe('re-planning when the navmesh changes', () => {
  beforeAll(startRecast, 60_000)

  // spec: CITY-NPC-R015
  it('navmesh_edit_replans_crossing_paths_within_one_second', () => {
    const world = createNavWorld()
    worlds.push(world)
    const changed: string[] = []
    installTile(world, build(chunk(0, 0)))
    installTile(world, build(chunk(1, 0)))
    hierRoute.bind(createHierRouter(world, { nodes: [portalBetween(1, [0, 0], [1, 0])] }))
    bindCrowd(world)
    const registry = new WalkRegistry()
    bindReplan(registry)

    // Three walkers cross chunk 0 from south to north; one walks inside chunk 1 only.
    const at = (p: NavVec3) => () => p
    const goals: NavVec3[] = [[40, 0, 200], [120, 0, 220], [100, 0, 200]]
    const starts: NavVec3[] = [[40, 0, 20], [120, 0, 20], [100, 0, 20]]
    for (let i = 0; i < 3; i++) expect('route' in (registry.start(i + 1, at(starts[i]), goals[i], ['walk']) as object)).toBe(true)
    expect('route' in (registry.start(9, at([300, 0, 20]), [400, 0, 200], ['walk']) as object)).toBe(true)
    const outsideBefore = registry.get(9)!.route
    const routeBefore = registry.get(1)!.route
    expect(registry.get(1)!.chunks.has(chunkIdOf(0, 0))).toBe(true)
    expect(registry.get(9)!.chunks.has(chunkIdOf(0, 0))).toBe(false)

    // Crowd agents: one on the edited chunk that stays on the mesh, one that the edit seals inside a wall.
    boundCrowd()!.add(1, [150, 0, 60])
    boundCrowd()!.add(2, [100, 0, 60])

    // The edit: a wall across the chunk with a gap at its east end, and a ring around the goal of walker 3.
    const edited = chunk(0, 0, [...wallWithGap, ...ring(100, 200), { min: [90, 0, 50], max: [110, 3, 70] }])
    expect(installTile(world, build(edited), (id) => changed.push(id))).toBe('replaced')
    expect(changed).toEqual([chunkIdOf(0, 0)])
    const result = onNavmeshChanged(chunkIdOf(0, 0))

    // The crossing walkers re-plan within 1 s; the walker with no way round gets NO_ROUTE; the outside walker keeps its path.
    expect(result.elapsedMs).toBeLessThan(1000)
    expect(result.replanned).toEqual([1, 2])
    expect(result.noRoute).toEqual([3])
    expect(registry.get(3)!.status).toBe('blocked')
    expect(registry.get(1)!.route).not.toBe(routeBefore)
    expect(registry.get(1)!.route.seconds).toBeGreaterThan(routeBefore.seconds)
    expect(registry.get(9)!.route).toBe(outsideBefore)

    // Detour keeps agents within 1 m of the new tile and removes the one the wall now covers.
    expect(result.moved).toEqual([1])
    expect(result.evicted).toEqual([2])
    expect(boundCrowd()!.has(1)).toBe(true)
    expect(boundCrowd()!.has(2)).toBe(false)
  }, 180_000)
})
