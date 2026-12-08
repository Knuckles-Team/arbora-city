/**
 * @file camera.browser.ts
 * @description CITY-AVATAR-R010.6 (the hot-path proof, test-spec T-024): the
 * demo at seed 42, the avatar placed beside a building wall, and every mode
 * of CITY-AVATAR-R001 visited in order — the real controller feeding the real
 * rig (CITY-AVATAR-R010.5) through every edge of the mode machine, one frame
 * captured per 60 Hz step. The acceptance is the row's: no camera position is
 * inside a building box in any captured frame. The caller chain the row names
 * runs through the embed page's `setCameraMode` (CITY-AVATAR-R007) and the
 * render loop's rig wiring; those rows are not landed, so the harness drives
 * the same seam they will — the mode machine into `cameraRig.update` — in the
 * page, on the same seed the demo mounts (`e2e/support/cameraPage.ts` holds
 * the proof). Chromium only; no renderer: the proof is the pose arithmetic
 * against the world data.
 */
// spec: CITY-AVATAR-R010.6
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import { AVATAR_MODES } from '../src/engine/avatar/mode'
import type { CameraRunResult } from './support/cameraPage'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

test('every_mode_frames_without_clipping', async ({ page }) => {
  // The catalog document is the inert page the module loads into, as every
  // support-module proof uses it; the proof itself reads only the seed-42 world.
  await page.goto('/city-kit/catalog.json')
  const run = (await page.evaluate(`(async () => {
    try {
      const m = await import('/@fs${ROOT}/e2e/support/cameraPage.ts')
      return { ok: true, result: await m.runCameraProof() }
    } catch (e) { return { ok: false, error: String((e && e.stack) || e) } }
  })()`)) as { ok: boolean; result?: CameraRunResult; error?: string }
  expect(run.ok, `the proof runs in the page${run.error === undefined ? '' : `: ${run.error}`}`).toBe(true)
  const result = run.result as CameraRunResult
  expect(result.violations, 'no camera position is inside a building box in any captured frame').toEqual([])
  const visited = new Set(result.modeRuns.map((modeRun) => modeRun.mode))
  for (const mode of AVATAR_MODES) {
    expect(visited.has(mode), `the suite visits ${mode} next to a building wall`).toBe(true)
  }
  const edges = new Set(result.legs.map((leg) => `${leg.from}:${leg.event}`))
  expect(edges.size, 'the walk covers every edge of the mode machine').toBe(10)
  expect(result.frameCount, 'frames are captured').toBeGreaterThan(0)
  expect(result.placement.wallOffsetM, 'the avatar stands beside a wall').toBeGreaterThan(0)
})
