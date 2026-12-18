/**
 * @file legend.test.ts
 * @description The encoding legend panel (CITY-HUD-R005): every rendered
 * legend row equals one row of the encoding table — the visual channel, the
 * encoded fact and the prose description — and the Legend button opens and
 * closes the panel without the simulation ever noticing.
 */
// spec: CITY-HUD-R005
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { FLEET_SNAPSHOT, fleetToConnectors } from '../../../src/engine/core/ecosystem'
import { ENCODING } from '../../../src/engine/core/encoding'
import { bus } from '../../../src/engine/core/events'
import { initSim, resetSim, world } from '../../../src/engine/core/sim'
import { createShell } from '../../../src/engine/core/shell'
import { initUI } from '../../../src/engine/core/ui'
import type { CityActions, CityRenderer } from '../../../src/engine/core/types'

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

/** The actions table, recording every call so a click can be proven inert. */
function recordingActions(calls: string[]): CityActions {
  return {
    dispatch: () => calls.push('dispatch'),
    onboard: () => calls.push('onboard'),
    focus: () => calls.push('focus'),
    overview: () => calls.push('overview'),
    setSelected: () => calls.push('setSelected'),
    speed: (v) => calls.push(`speed:${v}`),
    setActivity: () => calls.push('setActivity'),
    setAudio: () => calls.push('setAudio'),
    enterBuilding: () => calls.push('enterBuilding'),
    exitInterior: () => calls.push('exitInterior'),
    setView: () => calls.push('setView'),
    scrub: () => calls.push('scrub'),
    startTour: () => calls.push('startTour'),
    layoutEdit: async () => {
      calls.push('layoutEdit')
      return { ok: true }
    },
    toggleFirstPerson: () => calls.push('toggleFirstPerson'),
    openDialogue: () => calls.push('openDialogue'),
    sendDialogue: () => calls.push('sendDialogue'),
    closeDialogue: () => calls.push('closeDialogue'),
    npcDialogue: async () => {
      calls.push('npcDialogue')
      return {
        npcId: '',
        npcName: '',
        role: '',
        district: '',
        response: '',
        emotion: 'neutral' as const,
        gesture: 'nod' as const,
        duration: 0,
      }
    },
    npcNearby: () => {
      calls.push('npcNearby')
      return []
    },
  }
}

let container: HTMLElement

beforeEach(() => {
  bus.reset()
  resetSim()
  initSim(fleetToConnectors(FLEET_SNAPSHOT))
  container = document.createElement('div')
  document.body.appendChild(container)
})

afterEach(() => {
  document.body.innerHTML = ''
  bus.reset()
  resetSim()
})

describe('encoding legend panel (CITY-HUD-R005)', () => {
  it('derived_from_table', () => {
    const shell = createShell(container)
    const calls: string[] = []
    const ui = initUI(world, fakeRenderer(), recordingActions(calls), shell.els)
    const lines = Array.from(shell.els.legend!.querySelectorAll<HTMLElement>('.legend-line'))
    // One line per table row, in table order — the panel is the table.
    expect(ENCODING).toHaveLength(6)
    expect(lines).toHaveLength(ENCODING.length)
    for (const [i, row] of ENCODING.entries()) {
      const line = lines[i]
      expect(line, `row ${i} missing`).toBeTruthy()
      const children = Array.from(line.children)
      expect(children, `row ${i} must hold exactly three spans`).toHaveLength(3)
      for (const child of children) expect(child.tagName).toBe('SPAN')
      expect(children[0].className).toBe('legend-visual')
      expect(children[1].className).toBe('legend-fact')
      expect(children[2].className).toBe('legend-desc')
      expect(children[0].textContent).toBe(row.visual)
      expect(children[1].textContent).toBe(row.fact)
      expect(children[2].textContent).toBe(row.description)
    }
    // The v1 descriptions, word for word, in table order.
    expect(ENCODING.map((row) => row.description)).toEqual([
      'Taller buildings serve more tools.',
      'More lit windows mean more tool calls in flight.',
      'Scaffolding marks a building that is registered but not published.',
      'A red light flashes after a recent error.',
      'People queue at the door while approvals wait.',
      "Each silhouette and colour shows an agent's type and role.",
    ])
    ui.dispose()
  })

  it('always_available', () => {
    const shell = createShell(container)
    const calls: string[] = []
    const ui = initUI(world, fakeRenderer(), recordingActions(calls), shell.els)
    // The button exists in the shell's legend block, before the panel.
    const toggle = shell.els.legendToggle
    expect(toggle).toBeTruthy()
    expect(toggle!.tagName).toBe('BUTTON')
    expect(toggle!.textContent).toBe('Legend')
    expect(toggle!.hasAttribute('data-legend-toggle')).toBe(true)
    expect(toggle!.getAttribute('aria-expanded')).toBe('true')
    const block = container.querySelector<HTMLElement>('.city-legend')
    expect(block).toBeTruthy()
    const panel = shell.els.legendPanel
    expect(panel).toBeTruthy()
    expect(block!.contains(toggle!)).toBe(true)
    expect(block!.contains(panel!)).toBe(true)
    const order = Array.from(block!.children)
    expect(order.indexOf(toggle!)).toBeGreaterThanOrEqual(0)
    expect(order.indexOf(panel!)).toBeGreaterThanOrEqual(0)
    expect(order.indexOf(toggle!)).toBeLessThan(order.indexOf(panel!))

    // The panel is open at mount; a click hides it, the next click shows it.
    expect(panel!.hasAttribute('hidden')).toBe(false)
    toggle!.click()
    expect(panel!.hasAttribute('hidden')).toBe(true)
    expect(toggle!.getAttribute('aria-expanded')).toBe('false')
    toggle!.click()
    expect(panel!.hasAttribute('hidden')).toBe(false)
    expect(toggle!.getAttribute('aria-expanded')).toBe('true')

    // The simulation never noticed: the clicks dispatched nothing at all —
    // no clock command, no speed command, no pause.
    expect(calls).toEqual([])
    ui.dispose()
  })
})
