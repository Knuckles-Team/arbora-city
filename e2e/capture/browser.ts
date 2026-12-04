/**
 * @file browser.ts
 * @description CITY-CAPTURE-R002.1: the four reference cameras live in one file.
 * The golden capture harness (see CITY-CAPTURE-R002.2) mounts the city and
 * replays this pose set; the harness reads it through loadCameras.
 */
// spec: CITY-CAPTURE-R002.1
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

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
