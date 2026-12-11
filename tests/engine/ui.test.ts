/**
 * @file ui.test.ts
 * @description The operator UI layer (CITY-WORLD-R010/R027/R029) over a
 * real DOM: the population list is created once per character and patched
 * in place at the panel refresh (node identity survives the 4 Hz tick, and
 * so does the selection), the inspector patches its dynamic slots instead of
 * rebuilding, and every feed row carries the bus-stamped provenance and
 * replay marks. R097: the economic panel — treasury, RCI demand, tax
 * display, projection chart, policy timeline and zoning tool — opens with
 * the 'E' key and reads the live economy.
 */
// spec: CITY-WORLD-R010, CITY-ACCESS-R001.5, CITY-RUNTIME-R002.2, CITY-WORLD-R097
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { FLEET_SNAPSHOT, fleetToConnectors } from '../../src/engine/core/ecosystem'
import { clearEconomy, initEconomy, policyTimeline, projectedTreasury, setTaxRate, tickEconomy } from '../../src/engine/core/economy'
import { bus, injectLive, setReplaying } from '../../src/engine/core/events'
import { mulberry32 } from '../../src/engine/core/prng'
import { initSim, resetSim, world } from '../../src/engine/core/sim'
import { initUI } from '../../src/engine/core/ui'
import type { CityActions, CityRenderer, CityUiElements } from '../../src/engine/core/types'

function fakeRenderer(): CityRenderer {
  return {
    render: () => undefined,
    dispose: () => undefined,
    focus: () => undefined,
    overview: () => undefined,
    say: () => undefined,
    onResize: () => undefined,
    setSelected: () => undefined,
  }
}

const noopActions: CityActions = {
  dispatch: () => undefined,
  onboard: () => undefined,
  focus: () => undefined,
  overview: () => undefined,
  setSelected: () => undefined,
  speed: () => undefined,
  setActivity: () => undefined,
  setAudio: () => undefined,
  enterBuilding: () => undefined,
  exitInterior: () => undefined,
  setView: () => undefined,
  scrub: () => undefined,
  startTour: () => undefined,
  layoutEdit: async () => ({ ok: true }),
  toggleFirstPerson: () => undefined,
  openDialogue: () => undefined,
  sendDialogue: () => undefined,
  closeDialogue: () => undefined,
  npcDialogue: async () => ({
    npcId: '',
    npcName: '',
    role: '',
    district: '',
    response: '',
    emotion: 'neutral' as const,
    gesture: 'nod' as const,
    duration: 0,
  }),
  npcNearby: () => [],
}

function makeEls(): CityUiElements {
  const el = (tag: string): HTMLElement => {
    const e = document.createElement(tag)
    document.body.appendChild(e)
    return e
  }
  function btn(): HTMLButtonElement {
    const b = document.createElement('button')
    document.body.appendChild(b)
    return b
  }
  function input(type = 'text'): HTMLInputElement {
    const i = document.createElement('input')
    i.type = type
    document.body.appendChild(i)
    return i
  }
  return {
    popList: el('ol'),
    inspector: el('div'),
    feedList: el('div'),
    simBadge: el('div'),
    activityBadge: el('span'),
    clock: el('span'),
    mode: el('span'),
    banner: el('div'),
    modal: el('div'),
    legend: el('div'),
    tour: el('div'),
    statPop: el('span'),
    statKnow: el('span'),
    statTools: el('span'),
    statIncidents: el('span'),
    statConnectors: el('span'),
    btnDispatch: btn(),
    btnOverview: btn(),
    btnOnboard: btn(),
    btnDemo: btn(),
    btnAudio: btn(),
    btnView2d: btn(),
    btnView3d: btn(),
    scrubber: input('range'),
    scrubberReadout: el('span'),
    btnTour: btn(),
    btnEdit: btn(),
    editPanel: el('div'),
    speedButtons: [],
    speedBtn: btn(),
    layoutBtn: btn(),
    overlay: el('div'),
    playPauseBtn: btn(),
    replayBtn: btn(),
    helpBtn: btn(),
    legendToggle: btn(),
    legendPanel: el('div'),
    tourBtn: btn(),
  }
}

let els: CityUiElements | null = null

beforeEach(() => {
  bus.reset()
  resetSim()
  initSim(fleetToConnectors(FLEET_SNAPSHOT))
  els = makeEls()
})

afterEach(() => {
  document.body.innerHTML = ''
  bus.reset()
  resetSim()
  els = null
})

describe('population list (R027: in place, never rebuilt)', () => {
  it('creates each row once and patches it in place across 4 Hz refreshes', () => {
    const ui = initUI(world, fakeRenderer(), noopActions, els!)
    const rows = Array.from(els!.popList!.children)
    expect(rows).toHaveLength(world.characters.length)
    const first = rows[0]
    // Two panel refreshes (each over the 250 ms budget): same node instances.
    ui.tick(0.3)
    ui.tick(0.3)
    const again = Array.from(els!.popList!.children)
    expect(again).toHaveLength(world.characters.length)
    expect(again[0]).toBe(first) // node identity: no rebuild
    // The dynamic parts track the world: a state change re-colors the dot.
    const ch = world.characters[0]
    const stateBefore = ch.state
    if (stateBefore === 'idle') ch.state = 'tasked'
    else ch.state = 'idle'
    ui.tick(0.3)
    const dot = again[0].querySelector<HTMLElement>('.dot')
    expect(dot?.style.background).toBeTruthy()
    // And the refresh does not lose the listeners: the row still selects.
    again[0].dispatchEvent(new MouseEvent('click', { bubbles: true }))
    ui.dispose()
  })

  it('a selection survives the 4 Hz refresh on the same row node', () => {
    const ui = initUI(world, fakeRenderer(), noopActions, els!)
    const ch = world.characters[0]
    ui.select({ kind: 'character', id: ch.id })
    const row = els!.popList!.querySelector<HTMLElement>(`[data-id="${ch.id}"]`)
    expect(row?.classList.contains('selected')).toBe(true)
    ui.tick(0.3)
    ui.tick(0.3)
    const same = els!.popList!.querySelector<HTMLElement>(`[data-id="${ch.id}"]`)
    expect(same).toBe(row) // the selection did not move to a new node
    expect(same?.classList.contains('selected')).toBe(true)
    ui.select(null)
    ui.dispose()
  })
})

describe('inspector (in-place patching)', () => {
  it('enters and exits a selected building through the stable inspector action', () => {
    const calls: string[] = []
    const actions: CityActions = {
      ...noopActions,
      enterBuilding: (id) => calls.push(`enter:${id}`),
      exitInterior: () => calls.push('exit'),
    }
    const ui = initUI(world, fakeRenderer(), actions, els!)
    const building = Object.values(world.buildings)[0]
    expect(building).toBeTruthy()
    if (!building) return
    ui.select({ kind: 'building', id: building.id })
    const enter = els!.inspector!.querySelector<HTMLButtonElement>('[data-interior-action="enter"]')
    expect(enter?.textContent).toBe('Enter interior')
    enter?.click()
    expect(calls).toEqual([`enter:${building.id}`])
    const exit = els!.inspector!.querySelector<HTMLButtonElement>('[data-interior-action="exit"]')
    exit?.click()
    expect(calls).toEqual([`enter:${building.id}`, 'exit'])
    ui.dispose()
  })

  it('patches the dynamic slots instead of rebuilding the scaffold', () => {
    const ui = initUI(world, fakeRenderer(), noopActions, els!)
    const ch = world.characters[0]
    ui.select({ kind: 'character', id: ch.id })
    const stateBefore = els!.inspector!.querySelector<HTMLElement>('[data-slot="state"]')
    expect(stateBefore?.textContent).toBe(ch.state)
    // Change the world, refresh: same scaffold node, patched value.
    if (ch.state === 'idle') ch.state = 'tasked'
    else ch.state = 'idle'
    ch.mood = 'test mood'
    ch.context = 42
    ui.tick(0.3)
    const state = els!.inspector!.querySelector<HTMLElement>('[data-slot="state"]')
    expect(state).toBe(stateBefore) // no rebuild
    expect(state?.textContent).toBe(ch.state)
    expect(els!.inspector!.querySelector<HTMLElement>('[data-slot="mood"]')?.textContent).toBe('test mood')
    expect(els!.inspector!.querySelector<HTMLElement>('[data-slot="context"]')?.textContent).toBe('42%')
    ui.dispose()
  })

  it('the recent-activity slot re-renders only when a new event lands', () => {
    const ui = initUI(world, fakeRenderer(), noopActions, els!)
    const ch = world.characters[0]
    ui.select({ kind: 'character', id: ch.id })
    const eventsBefore = els!.inspector!.querySelector<HTMLElement>('[data-slot="events"]')
    ui.tick(0.3)
    expect(els!.inspector!.querySelector<HTMLElement>('[data-slot="events"]')).toBe(eventsBefore)
    ch.events.push({ type: 'task.queued', detail: 'new event' })
    ui.tick(0.3)
    const events = els!.inspector!.querySelector<HTMLElement>('[data-slot="events"]')
    expect(events).toBe(eventsBefore) // same container
    expect(events?.textContent).toContain('new event')
    ui.dispose()
  })
})

describe('feed rows carry the bus-stamped marks (R010/R029)', () => {
  it('every row shows its provenance mark: SIM for the simulation', () => {
    const ui = initUI(world, fakeRenderer(), noopActions, els!)
    bus.emit({ type: 'task.queued', detail: 'simulated row', provenance: 'simulated' })
    const rows = els!.feedList!.querySelectorAll('.feed-item')
    const row = rows[0] // the newest row is prepended
    expect(row.querySelector('.prov-chip.sim')?.textContent).toBe('SIM')
    expect(row.querySelector('.prov-chip.live')).toBeNull()
    expect(row.querySelector('.prov-chip.replay')).toBeNull()
    ui.dispose()
  })

  it('a live-injected row is marked LIVE', () => {
    const ui = initUI(world, fakeRenderer(), noopActions, els!)
    expect(injectLive({ type: 'tool.call', detail: 'from the fleet' })).toBe(true)
    const rows = els!.feedList!.querySelectorAll('.feed-item')
    const row = rows[0] // the newest row is prepended
    expect(row.querySelector('.prov-chip.live')?.textContent).toBe('LIVE')
    expect(row.querySelector('.prov-chip.sim')).toBeNull()
    ui.dispose()
  })

  it('rows emitted inside the replay window carry the REPLAY mark', () => {
    const ui = initUI(world, fakeRenderer(), noopActions, els!)
    setReplaying(true)
    try {
      bus.emit({ type: 'task.assigned', detail: 'inside the replay', provenance: 'simulated' })
    } finally {
      setReplaying(false)
    }
    const rows = els!.feedList!.querySelectorAll('.feed-item')
    const row = rows[0] // the newest row is prepended
    expect(row.querySelector('.prov-chip.replay')?.textContent).toBe('REPLAY')
    // The provenance mark stays honest too: the replayed world is simulated.
    expect(row.querySelector('.prov-chip.sim')).not.toBeNull()
    ui.dispose()
  })
})

describe('economic panels (R097)', () => {
  // spec: CITY-WORLD-R097
  it('economic_panels', () => {
    clearEconomy()
    initEconomy(mulberry32(42))
    // One tick fills the treasury projection (R114) the panel charts.
    tickEconomy()
    const ui = initUI(world, fakeRenderer(), noopActions, els!)
    const pressE = (): void => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', cancelable: true }))
    }
    // The panel refreshes its economic state on bus events: one event
    // updates the state, the next one repaints from it.
    const refresh = (): void => {
      bus.emit({ type: 'economy.refresh', detail: 'state refresh', provenance: 'simulated' })
      bus.emit({ type: 'economy.refresh', detail: 'state refresh', provenance: 'simulated' })
    }
    try {
      // 'E' opens the panel (R027 keyboard access); a second 'E' closes it.
      pressE()
      const panels = document.querySelectorAll('.econ-panel')
      const panel = panels[panels.length - 1] as HTMLElement
      expect(panel.getAttribute('aria-label')).toBe('Economic panel')
      expect(panel.classList.contains('hidden')).toBe(false)
      refresh()

      // The treasury reads the economy's projected seed (R114's first value).
      const treasury = `$${Math.max(0, projectedTreasury[0]).toLocaleString()}`
      expect(panel.querySelector('.econ-treasury')!.textContent).toBe(treasury)

      // One RCI demand percentage per zone, from the building stock (R083).
      expect(panel.textContent).toContain('RCI Demand')
      const buildings = Object.values(world.buildings)
      const share = (pred: (b: (typeof buildings)[number]) => boolean): string =>
        `${Math.round(Math.min(1, buildings.filter(pred).length / 3) * 100)}%`
      expect(panel.textContent).toContain(share((b) => b.kind.includes('house') || b.kind.includes('apartment')))
      expect(panel.textContent).toContain(
        share((b) => b.kind.includes('store') || b.kind.includes('mall') || b.kind.includes('restaurant')),
      )
      expect(panel.textContent).toContain(
        share((b) => b.kind.includes('industrial') || b.kind.includes('factory') || b.kind.includes('mine')),
      )

      // The projection chart (R114) and the policy timeline (R111) render.
      expect(panel.textContent).toContain('Treasury Projection (R114)')
      expect(panel.querySelector('svg polyline')).not.toBeNull()
      expect(panel.textContent).toContain('No policy changes yet')

      // The zoning tool offers the four zone types (R112).
      const buttonTexts = Array.from(panel.querySelectorAll('button')).map((b) => b.textContent)
      for (const zone of ['residential', 'commercial', 'industrial', 'mixed']) {
        expect(buttonTexts).toContain(zone)
      }

      // The tax display reads the live tax config (R111's policy source).
      expect(panel.querySelector('.econ-tax')!.textContent).toBe('20/20/20')

      // A tax change re-renders the panel: the rate moves, the timeline fills.
      setTaxRate('commercial', 0.25)
      refresh()
      expect(panel.querySelector('.econ-tax')!.textContent).toBe('20/25/20')
      expect(panel.textContent).toContain('tax')
      expect(panel.textContent).not.toContain('No policy changes yet')

      // Determinism: with no tick in between, the treasury reading is stable.
      expect(panel.querySelector('.econ-treasury')!.textContent).toBe(treasury)

      // The second 'E' closes the panel again.
      pressE()
      expect(panel.classList.contains('hidden')).toBe(true)
    } finally {
      ui.dispose()
      clearEconomy()
      policyTimeline.length = 0
    }
  })
})
