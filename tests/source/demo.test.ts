/**
 * @file demo.test.ts
 * @description CITY-SOURCE-R006: the demo source is labelled everywhere. Every element a demo run yields carries
 * provenance `demo`, and the page shows the `DEMO` badge and the banner `Demo city: no Arbora connection`.
 * @vitest-environment jsdom
 */
// spec: CITY-SOURCE-R006
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { SimMessage } from '../../src/engine/runtime/messages'
import { createShell, DEMO_BANNER, labelSource } from '../../src/engine/core/shell'
import { DEMO_FLEET_CLASSES } from '../../src/source/demo/fleetClasses'
import { createDemoSource } from '../../src/source/demo/index'
import { parseScenario } from '../../src/source/scenario'
import { startHeadlessCity } from '../support/headlessCity'

const outage = parseScenario(JSON.parse(readFileSync(join(__dirname, '..', '..', 'scenarios', 'outage.json'), 'utf8')))

describe('the demo source', () => {
  // spec: CITY-SOURCE-R006
  it('every_demo_element_is_labelled', async () => {
    const source = createDemoSource(7, { scenario: outage })
    expect(source.kind).toBe('demo')
    // spec: CITY-SOURCE-R014.4 -- the demo source keeps its planet edits in
    // the local save: the planetEdits capability is on, every other stays off.
    const { planetEdits: planetEditsOn, ...restCapabilities } = source.capabilities
    expect(planetEditsOn).toBe(true)
    expect(Object.values(restCapabilities).every((c) => c === false)).toBe(true)

    // A demo run: every message carries the buildings, characters, vehicles and feed entries of the run, and says what they are.
    const city = await startHeadlessCity({ seed: 7, startTimeS: 22 * 3600, speed: 4, scenario: outage, classes: DEMO_FLEET_CLASSES })
    await city.runTo(400)
    const worlds = city.posted.filter((m): m is Extract<SimMessage, { type: 'world' }> => m.type === 'world')
    expect(worlds.length).toBeGreaterThan(50)
    expect(worlds.every((w) => w.provenance === 'demo')).toBe(true)
    const full = worlds[0]
    expect(Object.keys(full.buildings?.changed ?? {}).length).toBeGreaterThan(0)
    expect(Object.keys(full.characters?.changed ?? {}).length).toBeGreaterThan(0)
    // Every source event the scenario fired is a demo entry.
    const applied = worlds.flatMap((w) => w.applied)
    expect(applied.length).toBeGreaterThan(0)
    expect(applied.every((e) => e.provenance === 'demo')).toBe(true)

    // The badge reads DEMO and the banner says there is no connection; a served source shows neither.
    const container = document.createElement('div')
    document.body.append(container)
    const shell = createShell(container)
    labelSource(shell, 'arbora')
    expect(shell.demoBadge.classList.contains('hidden')).toBe(true)
    labelSource(shell, 'demo')
    expect(shell.demoBadge.textContent).toBe('DEMO')
    expect(shell.demoBadge.classList.contains('hidden')).toBe(false)
    expect(shell.els.banner?.textContent).toBe(DEMO_BANNER)
    expect(shell.els.banner?.classList.contains('hidden')).toBe(false)
    shell.dispose()
    container.remove()
  })

  // spec: CITY-SOURCE-R010.4
  it('demo_refuses_control_writes', async () => {
    const source = createDemoSource(42)
    expect(source.kind).toBe('demo')

    // Each control write rejects DEMO_NO_ACTIONS with no side effect.
    const writes: Array<[string, Promise<unknown>]> = [
      ['callTool', source.callTool('srv', 'tool', {})],
      ['decideApproval', source.decideApproval('a1', { decision: 'granted', planDigest: 'd', reason: 'r' })],
      ['decideProposal', source.decideProposal('p1', { decision: 'approve', proposalDigest: 'd', reason: 'r' })],
    ]
    for (const [name, promise] of writes) {
      await expect(promise, name).rejects.toMatchObject({ name: 'SourceError', code: 'DEMO_NO_ACTIONS' })
    }

    // Each list read returns an empty list.
    expect(await source.tools('srv')).toEqual([])
    expect(await source.approvals()).toEqual([])
    expect(await source.approvals({ state: 'pending' })).toEqual([])
    expect(await source.proposals()).toEqual([])

    // The single-item read has nothing to answer: the demo holds no approvals,
    // so it refuses rather than inventing an item (the source adds no fact).
    await expect(source.approval('a1')).rejects.toMatchObject({ name: 'SourceError', code: 'DEMO_NO_ACTIONS' })

    // A refusal repeats with no side effect.
    await expect(source.callTool('srv', 'tool', {})).rejects.toMatchObject({ code: 'DEMO_NO_ACTIONS' })
    expect(source.capabilities.control).toBe(false)
  })
})
