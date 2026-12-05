/**
 * @file photo.test.ts
 * @description CITY-RENDER-R003.1: photo mode is an explicit machine with a
 * bounded free camera.
 */
// spec: CITY-RENDER-R003.1
import { describe, expect, it } from 'vitest'
import { CityClockMachine } from '../../../src/engine/runtime/clock'
import {
  CAMERA_RADIUS_M,
  IllegalPhotoTransition,
  PhotoModeMachine,
  type PhotoEvent,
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
