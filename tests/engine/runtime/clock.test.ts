/**
 * @file clock.test.ts
 * @description CITY-RUNTIME-R002.3: one clock machine for pause, speed and time of day.
 */
// spec: CITY-RUNTIME-R002.3
import { describe, expect, it } from 'vitest'
import type { SourceEvent } from '../../../src/engine/core/effects'
import { CityClockMachine, ClockRefusal, IllegalClockTransition, PAUSE_BUFFER_MAX, RESUME_PER_TICK, type ClockEvent } from '../../../src/engine/runtime/clock'

const event = (seq: number): SourceEvent => ({ seq, at: seq * 10, tick: 0, stream: 'events', kind: 'run', state: null, subject: null, attrs: {}, provenance: 'live' })

describe('the clock machine', () => {
  // spec: CITY-RUNTIME-R002.3
  it('every_edge_speed_rules_and_live_pause_buffer', () => {
    // The 4 edges hold.
    const m = new CityClockMachine('demo')
    expect(m.transition({ type: 'SetSpeed', speed: 2 })).toBe('Running')
    expect(m.transition({ type: 'Pause' })).toBe('Paused')
    expect(m.transition({ type: 'SetSpeed', speed: 4 })).toBe('Paused')
    expect(m.transition({ type: 'Resume' })).toBe('Running')
    expect(m.speed).toBe(4)
    // The 2 other pairs raise.
    expect(() => m.transition({ type: 'Resume' })).toThrow(IllegalClockTransition)
    m.transition({ type: 'Pause' })
    expect(() => m.transition({ type: 'Pause' })).toThrow(IllegalClockTransition)
    // Demo speeds are 1, 2 and 4; a day lasts 600 s at speed 1.
    expect(() => m.transition({ type: 'SetSpeed', speed: 3 } as ClockEvent)).toThrow(ClockRefusal)
    m.transition({ type: 'Resume' })
    m.transition({ type: 'SetSpeed', speed: 1 })
    expect(m.gameSecondsPerSecond * 600).toBe(86400)

    // Live: the speed is fixed.
    const live = new CityClockMachine('live')
    expect(() => live.transition({ type: 'SetSpeed', speed: 2 })).toThrowError(expect.objectContaining({ code: 'LIVE_SPEED_FIXED' }))

    // A 12000-event pause keeps 10000 and adds one stream.gap; resume applies 400 per tick in seq order.
    live.transition({ type: 'Pause' })
    const batch = Array.from({ length: 12000 }, (_, i) => event(12000 - i))
    for (let i = 0; i < batch.length; i += 500) expect(live.offer(batch.slice(i, i + 500), 1000)).toEqual([])
    expect(live.buffered).toBe(PAUSE_BUFFER_MAX)
    expect(live.feedEntries()).toEqual([{ kind: 'stream.gap', dropped: 2000 }])
    live.transition({ type: 'Resume' })
    const first = live.drainTick()
    expect(first.length).toBe(RESUME_PER_TICK)
    expect(first[0]?.seq).toBe(2001)
    expect(first.map((e) => e.seq)).toEqual([...first.map((e) => e.seq)].sort((a, b) => a - b))
    let ticks = 1
    while (live.drainTick().length > 0) ticks++
    expect(ticks).toBe(25)
  })
})
