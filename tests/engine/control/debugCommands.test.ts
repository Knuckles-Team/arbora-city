// spec: CITY-CONTROL-R004.4
import { describe, expect, it } from 'vitest'
import { debugCommands, runDebug, SANDBOX_DEBUG_COMMANDS, type DebugContext } from '../../../src/engine/control/debugCommands'
import { describeActions } from '../../../src/engine/control/descriptors'

function context(sandbox: boolean): DebugContext & { log: string[]; speed: number } {
  let tick = 0
  const ctx = {
    sandbox,
    log: [] as string[],
    speed: 0,
    diagnostics: () => ({ frame: { lastMs: 16, avgMs: 16.5 }, terrainQueue: 0, assetQueue: 2, eventCursor: 41, tick }),
    selectFixture: (name: string) => {
      ctx.log.push(`select ${name}`)
      return name === 'hall'
    },
    markTrace: (label: string) => ctx.log.push(`mark ${label}`),
    paused: () => ctx.speed === 0,
    stepPaused: () => {
      tick++
    },
    tick: () => tick,
  }
  return ctx
}

describe('debug commands', () => {
  // spec: CITY-CONTROL-R004.4
  it('debug_is_sandbox_only_and_off_the_player_list', () => {
    // With sandbox true the three commands run and diagnostics return.
    const on = context(true)
    expect(debugCommands(true)).toEqual(['diagnostics', 'selectFixture', 'markTrace', 'stepPaused'])
    expect(runDebug(on, 'diagnostics')).toEqual({
      ok: true,
      value: { frame: { lastMs: 16, avgMs: 16.5 }, terrainQueue: 0, assetQueue: 2, eventCursor: 41, tick: 0 },
    })
    expect(runDebug(on, 'selectFixture', { name: 'hall' })).toEqual({ ok: true, value: { tick: 0 } })
    expect(runDebug(on, 'markTrace', { label: 'walk-start' })).toEqual({ ok: true, value: { tick: 0 } })
    expect(runDebug(on, 'stepPaused')).toEqual({ ok: true, value: { tick: 1 } })
    expect(on.log).toEqual(['select hall', 'mark walk-start'])
    // stepPaused needs the pause; an unknown fixture is a bad argument.
    on.speed = 1
    expect(runDebug(on, 'stepPaused')).toMatchObject({ ok: false, rejection: { code: 'PREREQUISITE_UNMET' } })
    expect(runDebug(on, 'selectFixture', { name: 'nowhere' })).toMatchObject({ ok: false, rejection: { code: 'BAD_ARGUMENT' } })

    // With sandbox false they refuse UNKNOWN_ACTION and change nothing.
    const off = context(false)
    for (const name of SANDBOX_DEBUG_COMMANDS) {
      expect(runDebug(off, name, name === 'selectFixture' ? { name: 'hall' } : name === 'markTrace' ? { label: 'x' } : {})).toMatchObject({
        ok: false,
        rejection: { code: 'UNKNOWN_ACTION' },
      })
    }
    expect(off.log).toEqual([])
    expect(off.tick()).toBe(0)
    expect(runDebug(off, 'diagnostics')).toMatchObject({ ok: true })

    // The player list holds none of them.
    const players = describeActions().map((d) => d.name)
    for (const name of [...SANDBOX_DEBUG_COMMANDS, 'diagnostics']) {
      expect(players.some((p) => p === name || p.endsWith(`.${name}`))).toBe(false)
    }
  })
})
