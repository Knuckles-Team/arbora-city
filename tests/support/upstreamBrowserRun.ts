/**
 * What the browser page runs for CITY-ARCH-R020.8: the route and both digests of the reference scene, from
 * engine code only. The suite imports this through the dev server, starts the engines first and compares the
 * result with `tests/fixtures/upstream-digest.json`.
 */
import { sha256Hex } from '../../src/engine/nav/sha256'
import { buildScene, initialState, runScene, simStateDigest } from './upstreamScene'
import { runRoute, type RouteResult } from './upstreamRoute'
import { runRecastDigestScene } from '../engine/arch/recast.digest'

export interface BrowserRun {
  route: RouteResult
  jolt: string
  recast: string
  full: string
  tick: number
}

/** Run the route, the physics scene and the crowd scene; the engines are already started. */
export const browserRun = (): BrowserRun => {
  const route = runRoute(20)
  const { host, world } = buildScene(30, initialState().actors)
  const state = runScene(host, initialState(), 1200)
  world.dispose()
  const jolt = simStateDigest(state)
  const recast = runRecastDigestScene().digest
  return { route, jolt, recast, full: sha256Hex(new TextEncoder().encode(`${jolt}:${recast}`)), tick: state.tick }
}
