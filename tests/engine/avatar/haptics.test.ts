/**
 * @file haptics.test.ts
 * @description CITY-AVATAR-R021: vibration feedback is bounded and optional —
 * the hit, collision and landing effects, a strictly stronger one replacing
 * the current effect, the setting and reduced motion muting every effect, and
 * a missing actuator a no-op while the touch seam carries the duration.
 */
// spec: CITY-AVATAR-R021
import { describe, expect, it, vi } from 'vitest'
import { createHaptics, type HapticActuator, type HapticEffectOptions } from '../../../src/engine/avatar/haptics'

interface PlayCall {
  type: string
  options: { duration: number; strongMagnitude: number; weakMagnitude: number }
}

/** A fake actuator recording every effect the handle plays. */
function fakeActuator(): { actuator: HapticActuator; calls: PlayCall[] } {
  const calls: PlayCall[] = []
  const actuator: HapticActuator = {
    playEffect: (type, options: HapticEffectOptions) => {
      calls.push({ type, options: { duration: options.duration, strongMagnitude: options.strongMagnitude, weakMagnitude: options.weakMagnitude } })
      return undefined
    },
  }
  return { actuator, calls }
}

/** The collision duration one scale sample plays, through a fresh handle. */
function collisionMs(scale: number): number {
  const { actuator, calls } = fakeActuator()
  createHaptics({ actuator }).rumble('collision', scale)
  return calls[0]?.options.duration ?? -1
}

describe('CITY-AVATAR-R021', () => {
  it('effects_priority_setting_and_noop', () => {
    // With neither actuator nor vibrate, rumble does nothing and throws nothing.
    const bare = createHaptics()
    expect(() => bare.rumble('hit', 1)).not.toThrow()

    // Impact speed scales the collision across 120 to 300 ms, clamped. Each
    // sample runs a fresh handle; the touch seam stays absent until below.
    expect(collisionMs(0)).toBe(120)
    expect(collisionMs(0.5)).toBe(210)
    expect(collisionMs(1)).toBe(300)
    expect(collisionMs(5)).toBe(300)
    expect(collisionMs(-1)).toBe(120)

    // A fake navigator.vibrate: the touch seam the default reads.
    const vibrate = vi.fn(() => true)
    ;(navigator as unknown as { vibrate?: (pattern: number | number[]) => boolean }).vibrate = vibrate

    // A hit plays 80 ms at strong 0.5 and weak 0.3, through dual-rumble.
    const { actuator, calls } = fakeActuator()
    const haptics = createHaptics({ actuator })
    haptics.rumble('hit', 1)
    expect(calls).toHaveLength(1)
    expect(calls[0]?.type).toBe('dual-rumble')
    expect(calls[0]?.options.duration).toBe(80)
    expect(calls[0]?.options.strongMagnitude).toBe(0.5)
    expect(calls[0]?.options.weakMagnitude).toBe(0.3)
    // The touch seam carries the same duration.
    expect(vibrate).toHaveBeenCalledWith(80)

    // A full-scale collision plays 300 ms and replaces the hit; equal or
    // weaker effects are ignored while it is current.
    haptics.rumble('collision', 1)
    expect(calls).toHaveLength(2)
    expect(calls[1]?.options.duration).toBe(300)
    haptics.rumble('landing', 1) // 60 ms — weaker
    haptics.rumble('hit', 1) // 80 ms — weaker
    haptics.rumble('collision', 1) // 300 ms — equal
    expect(calls).toHaveLength(2)
    expect(vibrate).toHaveBeenCalledTimes(2)

    // The setting off plays nothing.
    const muted = createHaptics({ actuator, vibration: false })
    muted.rumble('hit', 1)
    expect(calls).toHaveLength(2)
    expect(vibrate).toHaveBeenCalledTimes(2)

    // Reduced motion mutes every effect too.
    const calm = createHaptics({ actuator, reducedMotion: true })
    calm.rumble('hit', 1)
    expect(calls).toHaveLength(2)
    expect(vibrate).toHaveBeenCalledTimes(2)

    // A missing actuator is a no-op on the actuator path while the touch
    // seam carries the duration.
    const noActuator = createHaptics()
    noActuator.rumble('hit', 1)
    expect(calls).toHaveLength(2)
    expect(vibrate).toHaveBeenCalledTimes(3)
    expect(vibrate).toHaveBeenLastCalledWith(80)
  })
})
