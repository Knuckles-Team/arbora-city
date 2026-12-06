/**
 * @file golden.browser.ts
 * @description The golden capture suite: CITY-CAPTURE-R002.2 writes the eight
 * captures (four reference cameras at noon and midnight) under build/captures;
 * CITY-CAPTURE-R002.4 proves the captures land on the same luminance grids at
 * one seed, and that the seed option reaches the world state at another; the
 * later rows add the compare against the approved grids (R002.6) and the
 * regression proof (R003.6) to this file.
 * Chromium, the software profile, the webgl2 backend pinned by the harness.
 */
// spec: CITY-CAPTURE-R002.2
// spec: CITY-CAPTURE-R002.4
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { PNG } from 'pngjs'
import { lumaGrid } from '../../src/engine/capture/lumaGrid'
import { CAPTURE_CLOCK_S, CAPTURE_DIR, CAPTURE_HEIGHT, CAPTURE_WIDTH, captureView, loadCameras, openCapturePage, writeCapture, type CaptureResult, type CaptureSession, type CaptureTime } from './browser'

const TIMES: readonly CaptureTime[] = ['noon', 'midnight']

/** The mean absolute cell difference between two captures' luminance grids. */
const gridMeanAbsDiff = (a: Buffer, b: Buffer): number => {
  const ga = lumaGrid(PNG.sync.read(a).data, CAPTURE_WIDTH, CAPTURE_HEIGHT)
  const gb = lumaGrid(PNG.sync.read(b).data, CAPTURE_WIDTH, CAPTURE_HEIGHT)
  let sum = 0
  for (let i = 0; i < ga.length; i++) sum += Math.abs(ga[i] - gb[i])
  return sum / ga.length
}

/** Capture the full set: both held times, every reference camera, in key order. */
async function captureEight(session: CaptureSession): Promise<Record<string, CaptureResult>> {
  const out: Record<string, CaptureResult> = {}
  for (const time of TIMES) {
    // The clock holds once per time of day; every capture is pose, frame and save.
    await session.page.evaluate(`window.__cityFidelity.holdAt(${CAPTURE_CLOCK_S[time]})`)
    for (const camera of loadCameras()) {
      const capture = await captureView(session.page, camera, time)
      out[capture.key] = capture
    }
  }
  return out
}

test('eight_captures_written', async ({ browser }) => {
  test.setTimeout(900_000)
  const cameras = loadCameras()
  expect(cameras).toHaveLength(4)
  const session = await openCapturePage(browser)
  try {
    for (const [key, capture] of Object.entries(await captureEight(session))) {
      expect(capture.ms, `${key} finishes within 10 s`).toBeLessThan(10_000)
      writeCapture(join(CAPTURE_DIR, `${key}.png`), capture.png)
    }
    for (const camera of cameras) {
      for (const time of TIMES) {
        const file = join(CAPTURE_DIR, `${camera.name}-${time}.png`)
        expect(existsSync(file), `${file} exists`).toBe(true)
        const png = PNG.sync.read(readFileSync(file))
        expect([png.width, png.height], `${file} is the capture size`).toEqual([CAPTURE_WIDTH, CAPTURE_HEIGHT])
      }
    }
  } finally {
    await session.close()
  }
})

// spec: CITY-CAPTURE-R002.4
test('seed_42_repeats_and_seed_99_agrees', async ({ browser }) => {
  test.setTimeout(1_800_000)
  const run = async (seed: number): Promise<{ captures: Record<string, CaptureResult>; stateSeed: number }> => {
    const session = await openCapturePage(browser, seed)
    try {
      const captures = await captureEight(session)
      const stateSeed = (await session.page.evaluate(
        () => (window as unknown as { arboraCityHandle: { getState(): { seed: number } } }).arboraCityHandle.getState().seed,
      )) as number
      return { captures, stateSeed }
    } finally {
      await session.close()
    }
  }
  const first = await run(42)
  const second = await run(42)
  const keys = Object.keys(first.captures).sort()
  expect(keys).toHaveLength(8)
  for (const key of keys) {
    expect(gridMeanAbsDiff(first.captures[key].png, second.captures[key].png), `${key}: two seed-42 runs agree within 2.55`).toBeLessThanOrEqual(2.55)
  }
  const other = await run(99)
  expect(other.stateSeed, 'the seed option reaches the world state').toBe(99)
  for (const key of keys) {
    expect(gridMeanAbsDiff(first.captures[key].png, other.captures[key].png), `${key}: the demo world does not move with the seed`).toBeLessThanOrEqual(2.55)
  }
})
