/**
 * @file browser.ts
 * @description CITY-CAPTURE-R002.1: the four reference cameras live in one file.
 * CITY-CAPTURE-R002.2: the golden capture harness — it opens the embed page on
 * the demo source with the webgl2 backend pinned, sizes the city holder to the
 * 1280×720 capture size through the page's own ResizeObserver path, holds the
 * world clock per time of day and captures every reference camera mid-frame.
 */
// spec: CITY-CAPTURE-R002.1
// spec: CITY-CAPTURE-R002.2
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Browser, BrowserContext, Page } from '@playwright/test'
import { openCity } from '../support/openCity'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

/** The capture size every golden is written at (CITY-CAPTURE-R002.1). */
export const CAPTURE_WIDTH = 1280
export const CAPTURE_HEIGHT = 720

/** Where the harness writes the golden PNGs (gitignored; CI uploads them). */
export const CAPTURE_DIR = join(ROOT, 'build', 'captures')

/** The two held times of day of the golden set. */
export type CaptureTime = 'noon' | 'midnight'

/** The in-game seconds each held time lands on; midnight wraps the day. */
export const CAPTURE_CLOCK_S: Record<CaptureTime, number> = { noon: 12 * 3600, midnight: 24 * 3600 }

export interface ReferenceCamera {
  name: string
  position: { x: number; y: number; z: number }
  target: { x: number; y: number; z: number }
  /** Field of view in degrees. */
  fov: number
  /** Width/height ratio (16/9 is 1.7778). */
  aspect: number
}

/**
 * Load the reference cameras from `e2e/cameras.json`.
 * @returns The four cameras of the reference capture set.
 */
export function loadCameras(): ReferenceCamera[] {
  return JSON.parse(readFileSync(join(ROOT, 'e2e', 'cameras.json'), 'utf8')) as ReferenceCamera[]
}

/**
 * An open capture page: the embed demo city at one seed, the webgl2 backend
 * pinned, the world settled and the city holder sized to the capture size —
 * the canvas backing store is 1280×720 and the camera aspect follows it
 * through the page's own ResizeObserver -> onResize path.
 */
export interface CaptureSession {
  context: BrowserContext
  page: Page
  close(): Promise<void>
}

/**
 * Open one capture page.
 * @param browser - The browser the playwright run drives.
 * @param seed - The world seed (the harness captures at seed 42 by default).
 * @returns The session; the caller closes it.
 */
export async function openCapturePage(browser: Browser, seed = 42): Promise<CaptureSession> {
  const context = await browser.newContext({ viewport: { width: CAPTURE_WIDTH, height: CAPTURE_HEIGHT }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  await openCity(page, { seed, source: 'demo', quality: 'high', extra: { renderer: 'webgl2' } })
  await page.waitForFunction(
    () => {
      const handle = (window as unknown as { arboraCityHandle?: { getPerf(): { programs: number } } }).arboraCityHandle
      return Boolean(handle) && handle!.getPerf().programs > 0
    },
    undefined,
    { timeout: 60_000 },
  )
  await page.waitForTimeout(3_000)
  // The capture size is the canvas backing store, which follows the city
  // holder through the page's ResizeObserver -> onResize path. The shell is
  // a fixed full-viewport flex column: the 54 px top bar and the two side
  // panels (232 + 292 px) are hidden so the holder — the only remaining
  // flex child — fills the 1280×720 viewport exactly. The canvas pixels
  // never show the chrome, so hiding it changes no capture.
  await page.evaluate(() => {
    const scope = document.querySelector('.city-scope')
    if (!scope) throw new Error('the city shell is not mounted')
    for (const selector of ['.city-topbar', '.city-left', '.city-right']) {
      const chrome = scope.querySelector(selector)
      if (chrome instanceof HTMLElement) chrome.style.display = 'none'
    }
  })
  await page.waitForFunction(
    () => {
      const canvas = document.querySelector('canvas[data-engine]') as HTMLCanvasElement | null
      return Boolean(canvas) && canvas!.width === 1280 && canvas!.height === 720
    },
    undefined,
    { timeout: 10_000 },
  )
  return { context, page, close: () => context.close() }
}

/** One capture: the PNG bytes, the `<camera>-<time>` key and the milliseconds it took. */
export interface CaptureResult {
  key: string
  png: Buffer
  ms: number
}

/**
 * Wait until the rendered frame settles: the scene carries real-time
 * transitions (the building reveal pop, the wall-boost decay, the
 * construction slabs, the commit pulses) that the scrub hold re-triggers,
 * and a capture taken mid-transition is not the settled frame. Two
 * consecutive identical frame digests are the settle; the digest reads a
 * fresh rendered frame every call.
 */
async function waitStable(page: Page, timeoutMs = 20_000): Promise<void> {
  const deadline = Date.now() + timeoutMs
  let previous: string | null = null
  while (Date.now() < deadline) {
    const digest = (await page.evaluate('window.__cityFidelity.frameDigest()')) as string
    if (digest === previous) return
    previous = digest
  }
  throw new Error('the frame did not settle within 20 s')
}

/**
 * Capture one reference camera: place its pose through the fidelity seam,
 * wait for the settled frame, and read the canvas mid-frame with `toBlob`,
 * where the drawing buffer is live. The clock hold is the caller's (once per
 * time of day); `ms` measures the pose, the settle, the frame and the save —
 * the capture (CITY-CAPTURE-R002.2).
 */
export async function captureView(page: Page, camera: ReferenceCamera, time: CaptureTime): Promise<CaptureResult> {
  const started = Date.now()
  const pose = {
    position: [camera.position.x, camera.position.y, camera.position.z],
    target: [camera.target.x, camera.target.y, camera.target.z],
    fov: camera.fov,
  }
  await page.evaluate(`window.__cityFidelity.placeCamera(${JSON.stringify(pose)})`)
  await waitStable(page)
  const bytes = await page.evaluate(
    () =>
      new Promise<Uint8Array>((resolve, reject) => {
        requestAnimationFrame(() => {
          const canvas = document.querySelector('canvas[data-engine]') as HTMLCanvasElement | null
          if (!canvas) {
            reject(new Error('the 3D canvas is not mounted'))
            return
          }
          canvas.toBlob((blob) => {
            if (!blob) {
              reject(new Error('the canvas did not encode a PNG'))
              return
            }
            blob.arrayBuffer().then((buf) => resolve(new Uint8Array(buf)), reject)
          }, 'image/png')
        })
      }),
  )
  return { key: `${camera.name}-${time}`, png: Buffer.from(bytes), ms: Date.now() - started }
}

/**
 * Write one capture PNG under `build/captures/`, creating the directory.
 */
export function writeCapture(path: string, png: Buffer): void {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, png)
}

