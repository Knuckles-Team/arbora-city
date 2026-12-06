/**
 * @file golden.browser.ts
 * @description The golden capture suite: CITY-CAPTURE-R002.2 writes the eight
 * captures (four reference cameras at noon and midnight) under build/captures;
 * the later rows add the determinism proof (R002.4), the compare against the
 * approved grids (R002.6) and the regression proof (R003.6) to this file.
 * Chromium, the software profile, the webgl2 backend pinned by the harness.
 */
// spec: CITY-CAPTURE-R002.2
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { PNG } from 'pngjs'
import { CAPTURE_CLOCK_S, CAPTURE_DIR, CAPTURE_HEIGHT, CAPTURE_WIDTH, captureView, loadCameras, openCapturePage, writeCapture, type CaptureTime } from './browser'

const TIMES: readonly CaptureTime[] = ['noon', 'midnight']

test('eight_captures_written', async ({ browser }) => {
  test.setTimeout(900_000)
  const cameras = loadCameras()
  expect(cameras).toHaveLength(4)
  const session = await openCapturePage(browser)
  try {
    // The clock holds once per time of day; every capture is pose, frame and save.
    for (const time of TIMES) {
      await session.page.evaluate(`window.__cityFidelity.holdAt(${CAPTURE_CLOCK_S[time]})`)
      for (const camera of cameras) {
        const capture = await captureView(session.page, camera, time)
        expect(capture.ms, `${capture.key} finishes within 10 s`).toBeLessThan(10_000)
        writeCapture(join(CAPTURE_DIR, `${camera.name}-${time}.png`), capture.png)
      }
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
