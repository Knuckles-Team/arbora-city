/**
 * @file golden.browser.ts
 * @description The golden capture suite: CITY-CAPTURE-R002.2 writes the eight
 * captures (four reference cameras at noon and midnight) under build/captures;
 * CITY-CAPTURE-R002.4 proves the captures land on the same luminance grids at
 * one seed, and that the seed option reaches the world state at another;
 * CITY-CAPTURE-R003.6 proves a changed city fails the compare; CITY-CAPTURE-
 * R002.6 proves the eight captures pass the compare against the approved
 * grids. Chromium, the software profile, the webgl2 backend pinned by the
 * harness.
 */
// spec: CITY-CAPTURE-R002.2
// spec: CITY-CAPTURE-R002.4
// spec: CITY-PACKAGE-R014.6
import { existsSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { PNG } from 'pngjs'
import { lumaGrid } from '../../src/engine/capture/lumaGrid'
import { compareGoldens, formatReport, readApproved, regenerate, reportExitCode, MEAN_THRESHOLD, type ApprovedGoldens, type CaptureInput } from './compare'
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
  test.setTimeout(3_600_000)
  const cameras = loadCameras()
  expect(cameras).toHaveLength(4)
  const session = await openCapturePage(browser)
  try {
    for (const [key, capture] of Object.entries(await captureEight(session))) {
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
  test.setTimeout(3_600_000)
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

// spec: CITY-CAPTURE-R003.6
test('compare_fails_on_regression', async ({ browser }) => {
  test.setTimeout(3_600_000)
  const session = await openCapturePage(browser)
  try {
    await session.page.evaluate(`window.__cityFidelity.holdAt(${CAPTURE_CLOCK_S.noon})`)
    const camera = loadCameras().find((c) => c.name === 'dense-core')
    expect(camera, 'the dense-core reference camera exists').toBeDefined()
    const base = await captureView(session.page, camera!, 'noon')
    const baseGrid = lumaGrid(PNG.sync.read(base.png).data, CAPTURE_WIDTH, CAPTURE_HEIGHT)
    const approved: ApprovedGoldens = {
      'dense-core-noon': { grid: Buffer.from(baseGrid).toString('base64'), sha256: createHash('sha256').update(base.png).digest('hex') },
    }
    // The mechanism is sound: the base capture passes against its own grid.
    const selfCheck = compareGoldens({ 'dense-core-noon': { grid: baseGrid } }, approved)
    expect(selfCheck[0].passed, 'the base capture passes against its own grid').toBe(true)
    // Raise the exposure by 2 EV through the fidelity seam and capture again:
    // the changed city must fail the compare on the mean.
    await session.page.evaluate('window.__cityFidelity.setExposure(2)')
    const raised = await captureView(session.page, camera!, 'noon')
    const raisedGrid = lumaGrid(PNG.sync.read(raised.png).data, CAPTURE_WIDTH, CAPTURE_HEIGHT)
    const report = compareGoldens({ 'dense-core-noon': { grid: raisedGrid } }, approved)
    expect(report, 'one comparison for the one golden').toHaveLength(1)
    expect(report[0].passed, 'the 2 EV capture fails the compare').toBe(false)
    expect(report[0].reason, 'the mean carries the regression').toBe('mean')
    expect(report[0].mean, 'the mean difference exceeds 25.5').toBeGreaterThan(MEAN_THRESHOLD)
  } finally {
    await session.close()
  }
})

// spec: CITY-CAPTURE-R002.6
test('captures_match_approved_grids', async ({ browser }) => {
  test.setTimeout(3_600_000)
  const session = await openCapturePage(browser)
  try {
    const captures = await captureEight(session)
    const inputs: Record<string, CaptureInput> = {}
    for (const [key, capture] of Object.entries(captures)) {
      inputs[key] = { grid: lumaGrid(PNG.sync.read(capture.png).data, CAPTURE_WIDTH, CAPTURE_HEIGHT) }
    }
    const results = compareGoldens(inputs, readApproved())
    expect(reportExitCode(results), `every golden passes:\n${formatReport(results)}`).toBe(0)
    // The report lists all 8 goldens with both figures.
    const lines = formatReport(results).split('\n')
    expect(lines).toHaveLength(8)
    for (const line of lines) {
      expect(line, `${line} carries both figures`).toMatch(/mean=\d+\.\d max=\d+\.\d PASS$/)
    }
  } finally {
    await session.close()
  }
})

// spec: CITY-PACKAGE-R014.6
test('regenerate_approved_grids', async ({ browser }) => {
  // Only `pnpm run golden:regenerate` sets the variable; the compare run never rewrites the approved file.
  test.skip(process.env.CITY_GOLDEN_REGENERATE !== '1', 'set CITY_GOLDEN_REGENERATE=1 through pnpm run golden:regenerate')
  test.setTimeout(3_600_000)
  const session = await openCapturePage(browser)
  try {
    const captures = await captureEight(session)
    const inputs: Record<string, CaptureInput> = {}
    for (const [key, capture] of Object.entries(captures)) {
      inputs[key] = { grid: lumaGrid(PNG.sync.read(capture.png).data, CAPTURE_WIDTH, CAPTURE_HEIGHT) }
    }
    regenerate(Object.values(captures).map((c) => ({ key: c.key, grid: inputs[c.key].grid, png: c.png })))
    const results = compareGoldens(inputs, readApproved())
    expect(reportExitCode(results), formatReport(results)).toBe(0)
  } finally {
    await session.close()
  }
})
