/**
 * @file scenarioPlayer.test.ts
 * @description CITY-SOURCE-R011.2: the scenario player is an explicit state
 * machine on the simulation clock, and a replay of its log gives the same digests.
 */
// spec: CITY-SOURCE-R011.2
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { applyEvent } from '../../src/engine/core/effects'
import { InputLog } from '../../src/engine/runtime/inputLog'
import { stateDigest } from '../../src/engine/runtime/digest'
import { bootWorld, createSimTicker, replay, type DigestRecord } from '../../src/engine/runtime/replay'
import { DEMO_FLEET_CLASSES } from '../../src/source/demo/fleetClasses'
import { createDemoSource } from '../../src/source/demo/index'
import {
  createScenarioPlayer,
  IllegalScenarioTransition,
  ScenarioPlayerMachine,
  SCENARIO_PLAYER_EVENTS,
  SCENARIO_PLAYER_STATES,
  transition,
} from '../../src/source/demo/scenarioPlayer'
import { ScenarioError } from '../../src/source/errors'
import { parseScenario } from '../../src/source/scenario'

const outage = parseScenario(JSON.parse(readFileSync(join(__dirname, '..', '..', 'scenarios', 'outage.json'), 'utf8')))

describe('the scenario player', () => {
  // spec: CITY-SOURCE-R011.2
  it('every_edge_fires_steps_by_tick_and_replays_from_the_log', () => {
    // The 6 edges hold ...
    expect(transition('Empty', 'Load')).toBe('Loaded')
    expect(transition('Loaded', 'Start')).toBe('Playing')
    expect(transition('Playing', 'Pause')).toBe('Paused')
    expect(transition('Paused', 'Resume')).toBe('Playing')
    expect(transition('Playing', 'Elapsed')).toBe('Finished')
    for (const from of ['Loaded', 'Playing', 'Paused', 'Finished'] as const) expect(transition(from, 'Reset')).toBe('Loaded')
    // ... and other pairs raise.
    for (const [state, event] of [['Empty', 'Start'], ['Loaded', 'Pause'], ['Finished', 'Resume'], ['Paused', 'Elapsed']] as const) {
      expect(() => transition(state, event)).toThrow(IllegalScenarioTransition)
    }
    let illegal = 0
    for (const state of SCENARIO_PLAYER_STATES) {
      for (const event of SCENARIO_PLAYER_EVENTS) {
        try {
          ScenarioPlayerMachine.transition(state, event)
        } catch {
          illegal++
        }
      }
    }
    expect(illegal).toBe(SCENARIO_PLAYER_STATES.length * SCENARIO_PLAYER_EVENTS.length - 9)

    // A step at 2.5 s fires at tick 50, with provenance demo and a resolved subject.
    const one = parseScenario({
      version: 1,
      id: 'one',
      title: 'One',
      duration_s: 5,
      steps: [{ at_s: 2.5, stream: 'events.list', entry: { kind: 'alert', subject: { role: 'records-office' }, state: 'firing', attrs: {} } }],
    })
    const player = createScenarioPlayer(one, DEMO_FLEET_CLASSES)
    expect(player.state()).toBe('Loaded')
    player.start()
    expect(player.advance(49)).toEqual([])
    const [fired] = player.advance(50)
    expect(fired).toMatchObject({ seq: 1, tick: 50, at: 2500, kind: 'alert', state: 'firing', provenance: 'demo', subject: { role: 'records-office', server: 'nextcloud-mcp' } })
    expect(player.advance(100)).toEqual([])
    expect(player.state()).toBe('Finished')

    // A live pass of `outage` at speed 1 logs every fired batch; a replay of the log gives the same digests.
    const source = createDemoSource(42, { scenario: outage })
    bootWorld(42, null, { timeOfDayS: 22 * 3600 })
    const log = new InputLog()
    const live: DigestRecord[] = []
    const ticker = createSimTicker((tick) => {
      const events = source.player!.advance(tick)
      if (events.length > 0) {
        log.append({ tick, kind: 'events', payload: { substep: ticker.substeps, events } })
        for (const e of events) applyEvent(e)
      }
      if (tick % 100 === 0) live.push({ tick, digest: stateDigest() })
    })
    const until = 2400
    while (ticker.tick < until) ticker.substep(1)
    expect(source.player!.state()).toBe('Finished')
    expect(log.entries().flatMap((e) => (e.kind === 'events' ? e.payload.events : []))).toHaveLength(outage.steps.length)
    expect(live).toHaveLength(until / 100)
    expect(replay(42, null, log.entries(), until, { timeOfDayS: 22 * 3600, speed: 1 })).toEqual(live)

    // An absent role refuses at Start.
    const absent = createScenarioPlayer(outage, DEMO_FLEET_CLASSES.filter((c) => c.server !== 'nextcloud-mcp' && c.server !== 'paperless-ngx-mcp' && c.server !== 'stirlingpdf-mcp'))
    expect(() => absent.start()).toThrow(ScenarioError)
    expect(() => createScenarioPlayer(outage, []).start()).toThrow(/SCENARIO_ROLE_ABSENT/)
  })
})
