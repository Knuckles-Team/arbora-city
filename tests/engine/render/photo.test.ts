/**
 * @file photo.test.ts
 * @description CITY-RENDER-R003.1: photo mode is an explicit machine with a
 * bounded free camera. CITY-RENDER-R003.2: a capture saves one PNG — the
 * size cap, the demo badge and the download name.
 */
// spec: CITY-RENDER-R003.1, CITY-RENDER-R003.2
import { describe, expect, it } from 'vitest'
import type { Camera, Scene } from 'three'
import { CityClockMachine } from '../../../src/engine/runtime/clock'
import {
  badgeRect,
  BADGE_H,
  BADGE_MARGIN_PX,
  BADGE_W,
  capturePhoto,
  captureSize,
  CAMERA_RADIUS_M,
  IllegalPhotoTransition,
  PhotoModeMachine,
  type PhotoEvent,
  type PhotoFrameSource,
  type PhotoState,
} from '../../../src/engine/render/photo'

const STATES: PhotoState[] = ['Off', 'Composing', 'Capturing']
const EVENTS: PhotoEvent['type'][] = ['Enter', 'Capture', 'CaptureDone', 'Exit']

/** The pairs the row lists: state -> the events that have an edge there. */
const LEGAL: Record<PhotoState, PhotoEvent['type'][]> = {
  Off: ['Enter'],
  Composing: ['Capture', 'Exit'],
  Capturing: ['CaptureDone'],
}

/** The machine parked in `state` over a fresh clock. */
function inState(state: PhotoState): { machine: PhotoModeMachine; clock: CityClockMachine } {
  const clock = new CityClockMachine('demo')
  const machine = new PhotoModeMachine(clock, { camera: { x: 0, y: 12, z: 0 }, terrainHeight: 0, fov: 50, exposure: 0 })
  if (state === 'Composing' || state === 'Capturing') machine.transition({ type: 'Enter' })
  if (state === 'Capturing') machine.transition({ type: 'Capture' })
  return { machine, clock }
}

describe('the photo mode machine', () => {
  // spec: CITY-RENDER-R003.1
  it('every_edge_camera_bound_and_clock_restore', () => {
    // The 4 edges hold.
    const { machine: m, clock } = inState('Off')
    expect(clock.state).toBe('Running')
    expect(m.transition({ type: 'Enter' })).toBe('Composing')
    expect(m.transition({ type: 'Capture' })).toBe('Capturing')
    expect(m.transition({ type: 'CaptureDone' })).toBe('Composing')
    expect(m.transition({ type: 'Exit' })).toBe('Off')

    // The 8 other pairs raise IllegalPhotoTransition and leave the state unchanged.
    for (const state of STATES) {
      for (const type of EVENTS) {
        if (LEGAL[state].includes(type)) continue
        const { machine } = inState(state)
        let raised: unknown
        try {
          machine.transition({ type } as PhotoEvent)
        } catch (err) {
          raised = err
        }
        expect(raised, `${type} in ${state}`).toBeInstanceOf(IllegalPhotoTransition)
        const refusal = raised as IllegalPhotoTransition
        expect(refusal.state).toBe(state)
        expect(refusal.event).toBe(type)
        expect(machine.photoState).toBe(state)
      }
    }

    // Enter pauses the clock; exit restores a running clock to Running.
    const { machine: m2, clock: clock2 } = inState('Off')
    expect(clock2.state).toBe('Running')
    m2.transition({ type: 'Enter' })
    expect(clock2.state).toBe('Paused')
    m2.transition({ type: 'Exit' })
    expect(clock2.state).toBe('Running')

    // The free camera stops at 150 m of the entry pose.
    m2.transition({ type: 'Enter' })
    const far = m2.moveCamera({ x: 1000, y: 12, z: 0 })
    const dist = Math.sqrt(far.x * far.x + (far.y - 12) * (far.y - 12) + far.z * far.z)
    expect(dist).toBeCloseTo(CAMERA_RADIUS_M)
    expect(CAMERA_RADIUS_M).toBe(150)
    // And stays 1 m above the terrain.
    const low = m2.moveCamera({ x: 0, y: -100, z: 0 })
    expect(low.y).toBe(1)

    // While Off the camera does not move.
    m2.transition({ type: 'Exit' })
    const before = m2.cameraPosition
    m2.moveCamera({ x: 50, y: 12, z: 50 })
    expect(m2.cameraPosition).toEqual(before)

    // The controls: field of view 20 to 90 degrees, exposure minus 2 to plus 2 EV.
    expect(m2.setFov(10)).toBe(false)
    expect(m2.setFov(95)).toBe(false)
    expect(m2.setFov(50)).toBe(true)
    expect(m2.fieldOfView).toBe(50)
    expect(m2.setExposure(-3)).toBe(false)
    expect(m2.setExposure(2.5)).toBe(false)
    expect(m2.setExposure(0)).toBe(true)
    expect(m2.exposureEV).toBe(0)

    // The time-of-day override changes only the presentation: the clock is untouched.
    m2.setTimeOfDayOverride(720)
    expect(m2.timeOfDayOverride).toBe(720)
    expect(clock2.state).toBe('Running')

    // The hide-HUD toggle.
    expect(m2.toggleHud()).toBe(true)
    expect(m2.hudVisible).toBe(false)
    expect(m2.toggleHud()).toBe(false)
    expect(m2.hudVisible).toBe(true)
  })
})

describe('the capture', () => {
  // spec: CITY-RENDER-R003.2
  it('capture_size_cap_and_demo_badge', async () => {
    // Scale 2 of a 2560 px canvas gives 4096 px: the long side caps.
    expect(captureSize(2560, 1440, 2)).toEqual({ width: 4096, height: 2304 })
    expect(captureSize(2560, 1440, 1)).toEqual({ width: 2560, height: 1440 })
    expect(captureSize(1920, 1080, 2)).toEqual({ width: 3840, height: 2160 })
    expect(() => captureSize(2560, 1440, 3)).toThrow()

    // The frame source fakes the GPU boundary: every pixel is the frame
    // colour, and the last frame stays reachable so the stamp is visible.
    const FRAME = [42, 84, 126, 255] as const
    const frames: { width: number; height: number }[] = []
    let lastFrame: Uint8Array | null = null
    const source: PhotoFrameSource = {
      renderFrame: async (_scene, _camera, width, height) => {
        frames.push({ width, height })
        const pixels = new Uint8Array(width * height * 4)
        for (let i = 0; i < pixels.length; i += 4) {
          pixels[i] = FRAME[0]
          pixels[i + 1] = FRAME[1]
          pixels[i + 2] = FRAME[2]
          pixels[i + 3] = FRAME[3]
        }
        lastFrame = pixels
        return pixels
      },
    }
    const scene = {} as Scene
    const camera = {} as Camera
    const downloads: { name: string; png: Uint8Array }[] = []
    const download = (name: string, png: Uint8Array): void => {
      downloads.push({ name, png })
    }
    const now = new Date(2026, 11, 5, 13, 4, 5)

    // A demo capture holds the badge pixels in the bottom-right corner.
    const demoName = await capturePhoto(source, scene, camera, 2, {
      canvasWidth: 2560,
      canvasHeight: 1440,
      demo: true,
      now,
      download,
    })
    expect(demoName).toBe('arbora-city-photo-20261205-130405.png')
    expect(frames[0]).toEqual({ width: 4096, height: 2304 })
    expect(BADGE_W).toBe(33)
    expect(BADGE_H).toBe(17)
    expect(BADGE_MARGIN_PX).toBe(10)
    const badge = badgeRect(4096, 2304)
    expect(badge).toEqual({ x: 4096 - 10 - 33, y: 2304 - 10 - 17, width: 33, height: 17 })
    let white = 0
    let darkened = 0
    for (let y = badge.y; y < badge.y + badge.height; y++) {
      for (let x = badge.x; x < badge.x + badge.width; x++) {
        const i = (y * 4096 + x) * 4
        const r = lastFrame![i]
        if (r === 255 && lastFrame![i + 1] === 255 && lastFrame![i + 2] === 255) white++
        else if (r < FRAME[0]) darkened++
      }
    }
    // The glyphs are white; the block darkens the frame behind them.
    expect(white).toBeGreaterThan(0)
    expect(darkened).toBeGreaterThan(0)
    // Outside the badge the frame is untouched.
    const corner = (4096 - 1) * 4
    expect([lastFrame![corner], lastFrame![corner + 1], lastFrame![corner + 2], lastFrame![corner + 3]]).toEqual([...FRAME])

    // A live capture holds no badge: the bottom-right corner is the frame.
    await capturePhoto(source, scene, camera, 1, { canvasWidth: 64, canvasHeight: 64, demo: false, now, download })
    expect(frames[1]).toEqual({ width: 64, height: 64 })
    const liveBadge = badgeRect(64, 64)
    for (let y = liveBadge.y; y < liveBadge.y + liveBadge.height; y++) {
      for (let x = liveBadge.x; x < liveBadge.x + liveBadge.width; x++) {
        const i = (y * 64 + x) * 4
        expect([lastFrame![i], lastFrame![i + 1], lastFrame![i + 2], lastFrame![i + 3]]).toEqual([...FRAME])
      }
    }

    // The download is one PNG: the signature and the IHDR of the capture.
    expect(downloads).toHaveLength(2)
    expect(downloads[0].name).toBe('arbora-city-photo-20261205-130405.png')
    const png = downloads[0].png
    expect([...png.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    const view = new DataView(png.buffer, png.byteOffset, png.byteLength)
    expect(Array.from(png.subarray(12, 16), (b) => String.fromCharCode(b)).join('')).toBe('IHDR')
    expect(view.getUint32(16)).toBe(4096)
    expect(view.getUint32(20)).toBe(2304)
    expect(view.getUint8(24)).toBe(8)
    expect(view.getUint8(25)).toBe(6)
  })
})
