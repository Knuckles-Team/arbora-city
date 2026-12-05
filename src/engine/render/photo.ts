// spec: CITY-RENDER-R003.1
/**
 * @file photo.ts
 * @description Photo mode is an explicit machine with a bounded free camera.
 * `PhotoModeMachine` has the states `Off`, `Composing` and `Capturing`, and
 * the events `Enter`, `Capture`, `CaptureDone` and `Exit`. `Enter` pauses the
 * clock and `Exit` restores the clock state it found. The free camera stays
 * within 150 m of the entry pose and 1 m above the terrain. Controls: field of
 * view 20 to 90 degrees, exposure minus 2 to plus 2 EV, a time-of-day override
 * that changes only the presentation, and a hide-HUD toggle. Caller chain:
 * input or `dispatch` -> `src/engine/core/actions.ts` ->
 * `PhotoModeMachine.transition`.
 */
import type { CityClockMachine, ClockState } from '../runtime/clock'
import type { Camera, Scene } from 'three'

export type PhotoState = 'Off' | 'Composing' | 'Capturing'
export type PhotoEvent = { type: 'Enter' } | { type: 'Capture' } | { type: 'CaptureDone' } | { type: 'Exit' }

/** A world position in metres. */
export interface Vec3 {
  x: number
  y: number
  z: number
}

/** Raised for a state and event pair outside the four edges. */
export class IllegalPhotoTransition extends Error {
  readonly state: PhotoState
  readonly event: PhotoEvent['type']
  constructor(state: PhotoState, event: PhotoEvent['type']) {
    super(`IllegalPhotoTransition: ${event} in ${state}`)
    this.name = 'IllegalPhotoTransition'
    this.state = state
    this.event = event
  }
}

/** The free camera stays within this radius of the entry pose. */
export const CAMERA_RADIUS_M = 150
/** The free camera stays this far above the terrain. */
export const CAMERA_TERRAIN_CLEARANCE_M = 1
/** The field of view runs from 20 to 90 degrees. */
export const FOV_MIN_DEG = 20
export const FOV_MAX_DEG = 90
/** The exposure runs from minus 2 to plus 2 EV. */
export const EXPOSURE_MIN_EV = -2
export const EXPOSURE_MAX_EV = 2

/** The one transition table. */
const EDGES: Readonly<Record<string, PhotoState>> = Object.freeze({
  'Off:Enter': 'Composing',
  'Composing:Capture': 'Capturing',
  'Capturing:CaptureDone': 'Composing',
  'Composing:Exit': 'Off',
})

/** What the machine opens with. */
export interface PhotoModeOptions {
  /** The camera pose when photo mode opens. */
  camera: Vec3
  /** The terrain height under the camera, in metres. */
  terrainHeight: number
  /** The current field of view, degrees. */
  fov: number
  /** The current exposure, EV. */
  exposure: number
}

/** The photo mode machine. */
export class PhotoModeMachine {
  private state: PhotoState = 'Off'
  private readonly clock: CityClockMachine
  /** The clock state Enter found; Exit restores it. */
  private clockBeforeEnter: ClockState | null = null
  private camera: Vec3
  private readonly terrainHeight: number
  /** The entry pose the free camera is bounded by; null while Off. */
  private entryPose: Vec3 | null = null
  private fov: number
  private exposure: number
  /** The time-of-day override in game minutes; presentation only. */
  private timeOfDayMin: number | null = null
  private hudHidden = false

  constructor(clock: CityClockMachine, options: PhotoModeOptions) {
    this.clock = clock
    this.camera = { ...options.camera }
    this.terrainHeight = options.terrainHeight
    this.fov = options.fov
    this.exposure = options.exposure
  }

  /** The current photo state. */
  get photoState(): PhotoState {
    return this.state
  }

  /** The free camera position after the bounds. */
  get cameraPosition(): Vec3 {
    return { ...this.camera }
  }

  /** The field of view in degrees. */
  get fieldOfView(): number {
    return this.fov
  }

  /** The exposure in EV. */
  get exposureEV(): number {
    return this.exposure
  }

  /** The time-of-day override in game minutes, or none. */
  get timeOfDayOverride(): number | null {
    return this.timeOfDayMin
  }

  /** Whether the HUD is shown. */
  get hudVisible(): boolean {
    return !this.hudHidden
  }

  /**
   * Walk one event through the table. Any other pair raises
   * `IllegalPhotoTransition`. Enter pauses the clock and remembers the state
   * it found; Exit restores it.
   */
  transition(event: PhotoEvent): PhotoState {
    const next = EDGES[`${this.state}:${event.type}`]
    if (next === undefined) throw new IllegalPhotoTransition(this.state, event.type)
    if (event.type === 'Enter') {
      this.clockBeforeEnter = this.clock.state
      if (this.clock.state === 'Running') this.clock.transition({ type: 'Pause' })
      this.entryPose = { ...this.camera }
    }
    if (event.type === 'Exit') {
      const found = this.clockBeforeEnter
      if (found === 'Running' && this.clock.state === 'Paused') this.clock.transition({ type: 'Resume' })
      if (found === 'Paused' && this.clock.state === 'Running') this.clock.transition({ type: 'Pause' })
      this.clockBeforeEnter = null
      this.entryPose = null
    }
    this.state = next
    return next
  }

  /**
   * Move the free camera to `target`. It stops at 150 m of the entry pose and
   * 1 m above the terrain. While Off the camera does not move.
   */
  moveCamera(target: Vec3): Vec3 {
    if (this.state === 'Off' || this.entryPose === null) return { ...this.camera }
    const dx = target.x - this.entryPose.x
    const dy = target.y - this.entryPose.y
    const dz = target.z - this.entryPose.z
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)
    let x = dx
    let y = dy
    let z = dz
    if (dist > CAMERA_RADIUS_M) {
      const scale = CAMERA_RADIUS_M / dist
      x *= scale
      y *= scale
      z *= scale
    }
    const floor = this.terrainHeight + CAMERA_TERRAIN_CLEARANCE_M
    this.camera = {
      x: this.entryPose.x + x,
      y: Math.max(this.entryPose.y + y, floor),
      z: this.entryPose.z + z,
    }
    return { ...this.camera }
  }

  /** Set the field of view; 20 to 90 degrees, any other value refuses. */
  setFov(deg: number): boolean {
    if (deg < FOV_MIN_DEG || deg > FOV_MAX_DEG) return false
    this.fov = deg
    return true
  }

  /** Set the exposure; minus 2 to plus 2 EV, any other value refuses. */
  setExposure(ev: number): boolean {
    if (ev < EXPOSURE_MIN_EV || ev > EXPOSURE_MAX_EV) return false
    this.exposure = ev
    return true
  }

  /** A time-of-day override in game minutes; it changes only the presentation. */
  setTimeOfDayOverride(minutes: number | null): void {
    this.timeOfDayMin = minutes
  }

  /** Flip the hide-HUD toggle; returns whether the HUD is now hidden. */
  toggleHud(): boolean {
    this.hudHidden = !this.hudHidden
    return this.hudHidden
  }
}

// spec: CITY-RENDER-R003.2
/**
 * The capture (CITY-RENDER-R003.2): one frame at scale 1 or 2 of the canvas,
 * the long side capped at 4096 px, read back from the render target and
 * downloaded as `arbora-city-photo-<yyyyMMdd-HHmmss>.png`. A capture from the
 * demo source burns the `DEMO` badge into the bottom-right corner. The frame
 * itself arrives through the `PhotoFrameSource` seam, so a test drives the
 * whole capture without a GPU.
 */

/** The long side of a capture never exceeds this. */
export const CAPTURE_MAX_SIDE = 4096

/** The render seam of one capture: the renderer draws one frame and the pixels are read back as RGBA. */
export interface PhotoFrameSource {
  renderFrame(scene: Scene, camera: Camera, width: number, height: number): Promise<Uint8Array>
}

/** What one capture reads from the page. */
export interface CaptureOptions {
  /** The canvas size in pixels; the scale multiplies it and the long side caps. */
  canvasWidth: number
  canvasHeight: number
  /** True for the demo source: the capture burns the DEMO badge. */
  demo: boolean
  /** The moment of the capture; the filename reads it. */
  now?: Date
  /** The download of one PNG; the DOM path stands in by default. */
  download?(name: string, png: Uint8Array): void
}

/** The size one capture renders at: the scale of the canvas, the long side capped at 4096 px. */
export function captureSize(canvasWidth: number, canvasHeight: number, scale: number): { width: number; height: number } {
  if (scale !== 1 && scale !== 2) throw new Error(`the capture scale must be 1 or 2, not ${scale}`)
  let width = canvasWidth * scale
  let height = canvasHeight * scale
  const long = Math.max(width, height)
  if (long > CAPTURE_MAX_SIDE) {
    const factor = CAPTURE_MAX_SIDE / long
    width = Math.round(width * factor)
    height = Math.round(height * factor)
  }
  return { width, height }
}

// spec: CITY-RENDER-R003.2 — the DEMO badge: a 33 by 17 block ten pixels from
// the bottom-right corner, the glyphs white on the darkened frame.

/** The margin between the badge and the bottom-right corner. */
export const BADGE_MARGIN_PX = 10
/** The badge block width: four 5 px glyphs, 1 px gaps, 5 px padding. */
export const BADGE_W = 33
/** The badge block height: a 7 px glyph with 5 px padding. */
export const BADGE_H = 17

/** The badge rectangle of one capture size. */
export function badgeRect(width: number, height: number): { x: number; y: number; width: number; height: number } {
  return { x: width - BADGE_MARGIN_PX - BADGE_W, y: height - BADGE_MARGIN_PX - BADGE_H, width: BADGE_W, height: BADGE_H }
}

const GLYPH_W = 5
const GLYPH_H = 7
const GLYPH_GAP = 1
const BADGE_PAD = 5
const BADGE_TEXT = 'DEMO'

/** The 5 by 7 bitmap glyphs of the badge text. */
const BADGE_GLYPHS: Readonly<Record<string, readonly string[]>> = {
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
}

/** Burn the DEMO badge into the bottom-right corner of one frame. */
function burnBadge(pixels: Uint8Array, width: number, height: number): void {
  const rect = badgeRect(width, height)
  // The darkened block behind the glyphs.
  for (let row = 0; row < rect.height; row++) {
    for (let col = 0; col < rect.width; col++) {
      const i = ((rect.y + row) * width + (rect.x + col)) * 4
      pixels[i] = Math.round(pixels[i] * 0.35)
      pixels[i + 1] = Math.round(pixels[i + 1] * 0.35)
      pixels[i + 2] = Math.round(pixels[i + 2] * 0.35)
    }
  }
  // The glyphs in white.
  let gx = rect.x + BADGE_PAD
  const gy = rect.y + BADGE_PAD
  for (const ch of BADGE_TEXT) {
    const glyph = BADGE_GLYPHS[ch]
    for (let row = 0; row < GLYPH_H; row++) {
      for (let col = 0; col < GLYPH_W; col++) {
        if (glyph[row][col] !== '1') continue
        const i = ((gy + row) * width + (gx + col)) * 4
        pixels[i] = 255
        pixels[i + 1] = 255
        pixels[i + 2] = 255
      }
    }
    gx += GLYPH_W + GLYPH_GAP
  }
}

// spec: CITY-RENDER-R003.2 — the PNG encoder: the signature, IHDR, one IDAT
// through the browser compression stream and IEND, each chunk CRC-stamped.

/** The CRC32 table of the PNG chunks. */
const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
})()

function crc32(bytes: Uint8Array, start: number, end: number): number {
  let c = 0xffffffff
  for (let i = start; i < end; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

/** One PNG chunk: length, type, data and the CRC of type plus data. */
function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length)
  const view = new DataView(out.buffer)
  view.setUint32(0, data.length)
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i)
  out.set(data, 8)
  view.setUint32(8 + data.length, crc32(out, 4, 8 + data.length))
  return out
}

/** Encode one RGBA frame as a PNG. */
async function encodePng(pixels: Uint8Array, width: number, height: number): Promise<Uint8Array<ArrayBuffer>> {
  // One filter byte per scanline, then the row's RGBA pixels.
  const raw = new Uint8Array(height * (1 + width * 4))
  for (let y = 0; y < height; y++) {
    raw.set(pixels.subarray(y * width * 4, (y + 1) * width * 4), y * (1 + width * 4) + 1)
  }
  const stream = new CompressionStream('deflate')
  const writer = stream.writable.getWriter()
  const writing = writer.write(raw).then(() => writer.close())
  const reader = stream.readable.getReader()
  const parts: Uint8Array[] = []
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    parts.push(value)
  }
  await writing
  let total = 0
  for (const part of parts) total += part.length
  const idat = new Uint8Array(total)
  let at = 0
  for (const part of parts) {
    idat.set(part, at)
    at += part.length
  }

  const ihdr = new Uint8Array(13)
  const view = new DataView(ihdr.buffer)
  view.setUint32(0, width)
  view.setUint32(4, height)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // colour type: RGBA

  const signature = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  const body = [chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', new Uint8Array(0))]
  let size = signature.length
  for (const part of body) size += part.length
  const png = new Uint8Array(size)
  png.set(signature, 0)
  at = signature.length
  for (const part of body) {
    png.set(part, at)
    at += part.length
  }
  return png
}

/** The download of the DOM path: one anchor click over an object URL. */
function downloadDefault(name: string, png: Uint8Array<ArrayBuffer>): void {
  const url = URL.createObjectURL(new Blob([png], { type: 'image/png' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  anchor.click()
  URL.revokeObjectURL(url)
}

/** The filename stamp: `yyyyMMdd-HHmmss` of one moment. */
function stamp(now: Date): string {
  const p = (n: number): string => String(n).padStart(2, '0')
  return `${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}${p(now.getSeconds())}`
}

/**
 * Capture one photo (CITY-RENDER-R003.2): the frame is rendered at the
 * capture size, the demo badge burns into a demo capture, the PNG downloads
 * and its name comes back.
 */
export async function capturePhoto(
  source: PhotoFrameSource,
  scene: Scene,
  camera: Camera,
  scale: number,
  options: CaptureOptions,
): Promise<string> {
  const { width, height } = captureSize(options.canvasWidth, options.canvasHeight, scale)
  const pixels = await source.renderFrame(scene, camera, width, height)
  if (pixels.length !== width * height * 4) {
    throw new Error(`the frame returned ${pixels.length} pixels, expected ${width * height * 4}`)
  }
  if (options.demo) burnBadge(pixels, width, height)
  const name = `arbora-city-photo-${stamp(options.now ?? new Date())}.png`
  const png = await encodePng(pixels, width, height)
  ;(options.download ?? downloadDefault)(name, png)
  return name
}
