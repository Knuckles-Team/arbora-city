// spec: CITY-CONTROL-R004.2
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { createPlayerCommands, DEDUPE_WINDOW_MS, type PlayerCommand } from '../../../src/engine/control/playerCommands'
import refusals from '../../../src/engine/control/refusals.json'
import type { CityActions } from '../../../src/engine/core/types'

function recordingActions(): CityActions & { calls: string[] } {
  const calls: string[] = []
  const rec =
    (name: string) =>
    (...args: unknown[]): void => {
      calls.push(`${name}(${JSON.stringify(args)})`)
    }
  return {
    calls,
    dispatch: rec('dispatch'),
    onboard: rec('onboard'),
    focus: rec('focus'),
    overview: rec('overview'),
    setSelected: rec('setSelected'),
    speed: rec('speed'),
    setActivity: rec('setActivity'),
    setView: rec('setView'),
    scrub: rec('scrub'),
    setAudio: rec('setAudio'),
    enterBuilding: rec('enterBuilding'),
    exitInterior: rec('exitInterior'),
    startTour: rec('startTour'),
    layoutEdit: () => Promise.resolve({ ok: true }),
    toggleFirstPerson: rec('toggleFirstPerson'),
    openDialogue: rec('openDialogue'),
    sendDialogue: rec('sendDialogue'),
    closeDialogue: rec('closeDialogue'),
    npcDialogue: () => Promise.reject(new Error('unused')),
    npcNearby: () => [],
  }
}

describe('player commands', () => {
  // spec: CITY-CONTROL-R004.2
  it('verbs_type_results_reject_and_dedupe', () => {
    const actions = recordingActions()
    let tick = 10
    let now = 0
    const commands = createPlayerCommands({
      actions,
      tick: () => tick,
      nowMs: () => now,
      inputOwnedByHuman: () => false,
      canEnter: (id) => id === 'hall',
    })
    const run = (cmd: PlayerCommand | Record<string, unknown>) => commands.applyPlayerCommand(cmd)

    // One verb of each family returns an applied tick.
    const oneEach: PlayerCommand[] = [
      { requestId: 'w', family: 'world', verb: 'focus', args: { x: 4, z: -2 } },
      { requestId: 'v', family: 'vehicle', verb: 'enter', args: { entityId: 'hall' } },
      { requestId: 'n', family: 'npc', verb: 'talk', args: { npcId: 'npc-1' } },
      { requestId: 'm', family: 'mission', verb: 'accept', args: { missionId: 'run-1' } },
      { requestId: 's', family: 'save', verb: 'save', args: { slot: 'a' } },
      { requestId: 'a', family: 'audio', verb: 'mute', args: { muted: true } },
      { requestId: 'o', family: 'view', verb: 'setView', args: { view: '2d' } },
    ]
    for (const cmd of oneEach) {
      tick++
      const result = run(cmd)
      expect(result.requestId).toBe(cmd.requestId)
      expect(result.appliedTick).toBe(tick)
    }
    expect(run(oneEach[1]).entityId).toBe('hall')
    expect(actions.calls).toEqual([
      'focus([4,-2])',
      'enterBuilding(["hall"])',
      'openDialogue(["npc-1"])',
      'setAudio([false])',
      'setView(["2d"])',
    ])

    // A verb with no game system yet refuses before any action.
    expect(run(oneEach[3]).rejection?.code).toBe('PREREQUISITE_UNMET')
    expect(run(oneEach[4]).rejection?.code).toBe('PREREQUISITE_UNMET')
    expect(run({ requestId: 'e2', family: 'vehicle', verb: 'enter', args: { entityId: 'shed' } }).rejection?.code).toBe(
      'PREREQUISITE_UNMET',
    )

    // The unknown verb and the bad argument.
    expect(run({ requestId: 'u', family: 'world', verb: 'teleport', args: {} }).rejection?.code).toBe('UNKNOWN_ACTION')
    expect(run({ requestId: 'u2', family: 'combat', verb: 'fire', args: {} }).rejection?.code).toBe('UNKNOWN_ACTION')
    expect(run({ requestId: 'b', family: 'world', verb: 'focus', args: { x: 'north', z: 0 } }).rejection?.code).toBe('BAD_ARGUMENT')
    expect(run({ requestId: 'b2', family: 'world', verb: 'focus', args: { x: Infinity, z: 0 } }).rejection?.code).toBe('BAD_ARGUMENT')
    expect(run({ requestId: 'b3', family: 'npc', verb: 'talk', args: { npcId: 'x'.repeat(257) } }).rejection?.code).toBe(
      'BAD_ARGUMENT',
    )
    expect(run({ family: 'view', verb: 'overview', args: {} }).rejection?.code).toBe('BAD_ARGUMENT')

    // The retry returns the first result and applies once.
    const before = actions.calls.length
    const first = run({ requestId: 'r', family: 'view', verb: 'overview', args: {} })
    tick += 5
    now += DEDUPE_WINDOW_MS - 1
    const retry = run({ requestId: 'r', family: 'view', verb: 'overview', args: {} })
    expect(retry).toEqual(first)
    expect(actions.calls.length).toBe(before + 1)
    // The same id with another command refuses DUPLICATE_REQUEST and applies nothing.
    expect(run({ requestId: 'r', family: 'view', verb: 'setView', args: { view: '3d' } }).rejection?.code).toBe(
      'DUPLICATE_REQUEST',
    )
    expect(actions.calls.length).toBe(before + 1)
    // After 300 s the id is free again.
    now += 2
    expect(run({ requestId: 'r', family: 'view', verb: 'overview', args: {} }).appliedTick).toBe(tick)
    expect(actions.calls.length).toBe(before + 2)

    // Every rejection code has one line of text.
    expect(Object.keys(refusals)).toEqual(
      expect.arrayContaining(['UNKNOWN_ACTION', 'BAD_ARGUMENT', 'PREREQUISITE_UNMET', 'INPUT_OWNED', 'DUPLICATE_REQUEST']),
    )
    for (const line of Object.values(refusals)) expect(line).not.toMatch(/\n/)

    // The verbs never call a source write.
    const code = readFileSync(resolve(process.cwd(), 'src/engine/control/playerCommands.ts'), 'utf8')
    expect(code).not.toMatch(/\bsource\s*\.|saveEdits|\.confirm\(|control\.request/)
  })

  // spec: CITY-CONTROL-R004.2
  it('verbs refuse INPUT_OWNED while the person holds input', () => {
    const actions = recordingActions()
    const owned = vi.fn(() => true)
    const commands = createPlayerCommands({ actions, tick: () => 1, nowMs: () => 0, inputOwnedByHuman: owned, canEnter: () => true })
    expect(commands.applyPlayerCommand({ requestId: 'x', family: 'view', verb: 'overview', args: {} }).rejection?.code).toBe(
      'INPUT_OWNED',
    )
    expect(actions.calls).toEqual([])
  })
})
