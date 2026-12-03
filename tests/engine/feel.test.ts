// Game-feel primitives: coyote time and hitstop / impact frame.
import { describe, it, expect } from 'vitest'
import { CoyoteWindow, Hitstop } from '../../src/engine/core/feel'

function nonVacuous(count: number, what: string): void {
  expect(count, `non-vacuous guard: ${what} is empty`).toBeGreaterThan(0)
}

describe('CoyoteWindow', () => {
  it('allows a grounded jump immediately', () => {
    const coyote = new CoyoteWindow(100)
    expect(coyote.grounded()).toBe(true)
    expect(coyote.allowsJump(1_000)).toBe(true)
  })

  it('allows a jump within the grace window after leaving the ground', () => {
    const coyote = new CoyoteWindow(100)
    coyote.leaveGround(1_000)
    expect(coyote.allowsJump(1_000)).toBe(true)
    expect(coyote.allowsJump(1_050)).toBe(true)
    expect(coyote.allowsJump(1_099)).toBe(true)
  })

  it('refuses a jump once the grace window has spent', () => {
    const coyote = new CoyoteWindow(100)
    coyote.leaveGround(1_000)
    expect(coyote.allowsJump(1_100)).toBe(false)
    expect(coyote.allowsJump(1_500)).toBe(false)
    expect(coyote.remainingGraceMs(1_100)).toBe(0)
  })

  it('counts the remaining grace down', () => {
    const coyote = new CoyoteWindow(100)
    coyote.leaveGround(1_000)
    expect(coyote.remainingGraceMs(1_025)).toBe(75)
    expect(coyote.remainingGraceMs(1_000)).toBe(100)
  })

  it('re-arms after landing', () => {
    const coyote = new CoyoteWindow(100)
    coyote.leaveGround(1_000)
    coyote.land(1_050)
    expect(coyote.grounded()).toBe(true)
    expect(coyote.allowsJump(1_050)).toBe(true)
  })

  it('holds a zero grace window closed', () => {
    const coyote = new CoyoteWindow(0)
    coyote.leaveGround(1_000)
    expect(coyote.remainingGraceMs(1_000)).toBe(0)
    expect(coyote.allowsJump(1_000)).toBe(false)
  })
})

describe('Hitstop', () => {
  it('freezes the sim at the impact frame and releases freezeMs later', () => {
    const stop = new Hitstop(100)
    expect(stop.isFrozen(1_000)).toBe(false)
    stop.impact(42, 1_000)
    expect(stop.impactFrame()).toBe(42)
    expect(stop.untilMs()).toBe(1_100)
    expect(stop.isFrozen(1_000)).toBe(true)
    expect(stop.isFrozen(1_050)).toBe(true)
    expect(stop.isFrozen(1_100)).toBe(false)
  })

  it('releases early and clears the impact frame', () => {
    const stop = new Hitstop(100)
    stop.impact(7, 1_000)
    stop.release()
    expect(stop.isFrozen(1_000)).toBe(false)
    expect(stop.impactFrame()).toBeNull()
    expect(stop.untilMs()).toBeNull()
  })

  it('does not leave a stray freeze from a previous impact', () => {
    const stop = new Hitstop(100)
    stop.impact(1, 1_000)
    stop.impact(2, 1_050)
    expect(stop.impactFrame()).toBe(2)
    expect(stop.untilMs()).toBe(1_150)
    expect(stop.isFrozen(1_050)).toBe(true)
  })

  it('counts impacts as data — impact frames are never empty', () => {
    const frames: number[] = []
    for (const frame of [1, 2, 3]) {
      const stop = new Hitstop(50)
      stop.impact(frame, 1_000)
      expect(stop.impactFrame()).toBe(frame)
      frames.push(stop.impactFrame() as number)
    }
    nonVacuous(frames.length, 'impact frames')
    expect(frames).toContain(1)
  })
})
