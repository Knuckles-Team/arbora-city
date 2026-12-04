/**
 * @file upstreamDeterminism.test.ts
 * @description CITY-ARCH-R020.4: upstream engines step deterministically. The physics half (Jolt) and the
 * crowd half (Recast, `recast.digest.ts`) each give one digest; the fixture holds both and their join.
 */
// spec: CITY-ARCH-R020.4
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { sha256Hex } from '../../../src/engine/nav/sha256'
import { startJolt } from '../../support/jolt'
import { startRecast } from '../../support/recast'
import { freshRecords, resumeRecastScene, runRecastDigestScene, runRecastScene } from './recast.digest'
import { REPO_ROOT } from '../../support/kit'
import { buildScene, initialState, loadActor, runScene, saveActors, simStateDigest } from '../../support/upstreamScene'

beforeAll(async () => {
  await startRecast()
  await startJolt()
}, 60_000)

const FIXTURE = join(REPO_ROOT, 'tests', 'fixtures', 'upstream-digest.json')

describe('upstream determinism', () => {
  // spec: CITY-ARCH-R020.4
  it('replay_digest_is_stable_and_two_loads_agree', async () => {
    const digestOfRun = (frame: number): { digest: string; state: ReturnType<typeof initialState>; mid: ReturnType<typeof saveActors> } => {
      const { host, world } = buildScene(frame, initialState().actors)
      const half = runScene(host, initialState(), 600)
      const mid = saveActors(half)
      const state = runScene(host, half, 600)
      world.dispose()
      return { digest: simStateDigest(state), state, mid }
    }
    // 1200 ticks with 200 bodies, 1 character and 8 vehicles give one digest in two runs.
    const a = digestOfRun(1)
    const b = digestOfRun(2)
    expect(a.digest).toBe(b.digest)
    expect(a.state.actors.length).toBe(209)
    expect(a.state.tick).toBe(1200)

    // The crowd half: 500 agents for 1200 ticks give one digest in two runs.
    const crowdA = runRecastDigestScene()
    const crowdB = runRecastDigestScene()
    expect(crowdA.digest).toBe(crowdB.digest)
    expect(crowdA.agents).toBe(500)
    const full = sha256Hex(new TextEncoder().encode(`${a.digest}:${crowdA.digest}`))

    // The digest equals the fixture the browser proof checks too. UPDATE_UPSTREAM_DIGEST=1 rewrites the fixture.
    if (process.env.UPDATE_UPSTREAM_DIGEST === '1') {
      const prior = (() => {
        try {
          return JSON.parse(readFileSync(FIXTURE, 'utf8')) as Record<string, unknown>
        } catch {
          return {}
        }
      })()
      writeFileSync(FIXTURE, JSON.stringify({ ...prior, tick: 1200, jolt: a.digest, recast: crowdA.digest, full }, null, 2) + '\n')
    }
    const fixture = JSON.parse(readFileSync(FIXTURE, 'utf8')) as { tick: number; jolt: string; recast: string; full: string }
    expect(fixture.tick).toBe(1200)
    expect(a.digest).toBe(fixture.jolt)
    expect(crowdA.digest).toBe(fixture.recast)
    expect(full).toBe(fixture.full)

    // Two loads of one save give equal digests after 600 more ticks: the engines rebuild from our records only.
    const reload = (frame: number): string => {
      const state = { ...initialState(), tick: 600, actors: a.mid.map(loadActor) }
      const { host, world } = buildScene(frame, state.actors)
      const end = runScene(host, state, 600)
      world.dispose()
      return simStateDigest(end)
    }
    expect(reload(3)).toBe(reload(4))
    // The same holds for the crowd: two loads of one save agree after 600 more ticks.
    const half = runRecastScene(freshRecords(500), 600)
    expect(resumeRecastScene(half.records).digest).toBe(resumeRecastScene(half.records).digest)
  }, 300_000)
})
