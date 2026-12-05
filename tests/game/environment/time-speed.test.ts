/**
 * @file time-speed.test.ts
 * @description CITY-RUNTIME-R005.2: the player sets the time speed.
 * CITY-RUNTIME-R005.3: the day length and accelerated time come from the
 * same interface.
 */
// spec: CITY-RUNTIME-R005.2, CITY-RUNTIME-R005.3
import { beforeEach, describe, expect, it } from 'vitest'
import { getTimeSpeedController } from '../../../src/game/environment/time-speed/speed'
import { getDayNightRatioController } from '../../../src/game/environment/time-speed/ratio'
import {
  ACCELERATION_FACTOR,
  disableAcceleratedTime,
  enableAcceleratedTime,
  getEffectiveGameMinutesPerRealSecond,
  setTimeSpeedMode,
  toggleAcceleratedTime,
} from '../../../src/game/environment/time-speed/accelerate'
import { ClockRefusal } from '../../../src/engine/runtime/clock'

describe('time speed', () => {
  beforeEach(() => {
    setTimeSpeedMode('demo')
    disableAcceleratedTime()
    getTimeSpeedController().setSpeed(1.0)
  })

  // spec: CITY-RUNTIME-R005.2
  it('Time speed should set time speed', () => {
    const controller = getTimeSpeedController()
    // The default is 1.0: 60 game minutes per real minute.
    expect(controller.getSpeed()).toBe(1.0)
    expect(controller.getGameMinutesPerRealSecond()).toBe(60)
    // setSpeed(2) is accepted and the speed reads 2.
    expect(controller.setSpeed(2)).toBe(true)
    expect(controller.getSpeed()).toBe(2)
    expect(controller.getGameMinutesPerRealSecond()).toBe(30)
    // A call with 0 returns false and leaves the speed unchanged.
    expect(controller.setSpeed(0)).toBe(false)
    expect(controller.getSpeed()).toBe(2)
    // A call with 61 returns false and leaves the speed unchanged.
    expect(controller.setSpeed(61)).toBe(false)
    expect(controller.getSpeed()).toBe(2)
    // The bound accepts exactly 60.
    expect(controller.setSpeed(60)).toBe(true)
    expect(controller.getSpeed()).toBe(60)
  })

  // spec: CITY-RUNTIME-R005.3
  it('Day/night ratio should set day/night ratio', () => {
    const ratio = getDayNightRatioController()
    // The default share of day is 0.5.
    expect(ratio.getDayNightRatio()).toBe(0.5)
    // Ratio 0.7 is stored.
    ratio.setDayNightRatio(0.7)
    expect(ratio.getDayNightRatio()).toBe(0.7)
    // -0.5 and 1.5 clamp to 0 and 1.
    ratio.setDayNightRatio(-0.5)
    expect(ratio.getDayNightRatio()).toBe(0)
    ratio.setDayNightRatio(1.5)
    expect(ratio.getDayNightRatio()).toBe(1)
    // The day length is the share of the 24 game hours.
    ratio.setDayNightRatio(0.5)
    expect(ratio.getDayMinutes()).toBe(720)

    // Enabling acceleration raises the effective speed ten times.
    getTimeSpeedController().setSpeed(2)
    expect(getEffectiveGameMinutesPerRealSecond()).toBe(30)
    enableAcceleratedTime()
    expect(getEffectiveGameMinutesPerRealSecond()).toBe(30 * ACCELERATION_FACTOR)
    // Disabling restores it.
    disableAcceleratedTime()
    expect(getEffectiveGameMinutesPerRealSecond()).toBe(30)
    // The toggle flips it.
    toggleAcceleratedTime()
    expect(getEffectiveGameMinutesPerRealSecond()).toBe(30 * ACCELERATION_FACTOR)
    toggleAcceleratedTime()
    expect(getEffectiveGameMinutesPerRealSecond()).toBe(30)

    // Acceleration is refused in live mode with LIVE_SPEED_FIXED.
    setTimeSpeedMode('live')
    expect(() => enableAcceleratedTime()).toThrow(ClockRefusal)
    try {
      enableAcceleratedTime()
    } catch (err) {
      expect(err).toBeInstanceOf(ClockRefusal)
      expect((err as ClockRefusal).code).toBe('LIVE_SPEED_FIXED')
    }
  })
})
