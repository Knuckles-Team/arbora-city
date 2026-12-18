/**
 * @file legend.test.ts
 * @description The encoding legend panel (CITY-HUD-R005): every rendered row
 * matches the one encoding table in order — the visual channel, the encoded
 * fact and the prose description — and the legend opens from its button
 * without the simulation noticing: no clock command, no speed command, no
 * pause.
 */
// spec: CITY-HUD-R005
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ENCODING, legendRows } from '../../../src/engine/core/encoding'
import { FLEET_SNAPSHOT, fleetToConnectors } from '../../../src/engine/core/ecosystem'
import { bus } from '../../../src/engine/core/events'
import { createShell } from '../../../src/engine/core/shell'
import { initSim, resetSim, world } from '../../../src/engine/core/sim'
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

/** The page's action seam with a recording spy: every call lands in `calls`. */
function recordingActions(): { actions: CityActions; calls: string[] } {
  const calls: string[] = []
  const actions: CityActions = {
    dispatch: () => calls.push('dispatch'),
    onboard: (connectorId) => calls.push(`onboard:${connectorId}`),
    focus: (x, z) => calls.push(`focus:${x},${z}`),
    overview: () => calls.push('overview'),
    setSelected: (hit) => calls.push(`setSelected:${hit?.id ?? 'none'}`),
    speed: (value) => calls.push(`speed:${value}`),
    setActivity: (mode) => calls.push(`setActivity:${mode}`),
    setView: (view) => calls.push(`setView:${view}`),
    scrub: (offsetS) => calls.push(`scrub:${offsetS}`),
    setAudio: (on) => calls.push(`setAudio:${on}`),
    enterBuilding: (buildingId) => calls.push(`enterBuilding:${buildingId}`),
    exitInterior: () => calls.push('exitInterior'),
    startTour: () => calls.push('startTour'),
    layoutEdit: async () => {
      calls.push('layoutEdit')
      return { ok: true }
    },
    toggleFirstPerson: () => calls.push('toggleFirstPerson'),
    openDialogue: (npcId) => calls.push(`openDialogue:${npcId}`),
    sendDialogue: (npcId, message) => calls.push(`sendDialogue:${npcId}:${message}`),
    closeDialogue: () => calls.push('closeDialogue'),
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
    npcNearby: () => {
      calls.push('npcNearby')
      return []
    },
  }
  return { actions, calls }
}

let shell: ReturnType<typeof createShell> | null = null

beforeEach(() => {
  bus.reset()
  resetSim()
  initSim(fleetToConnectors(FLEET_SNAPSHOT))
  const container = document.createElement('div')
  document.body.appendChild(container)
  shell = createShell(container)
})

afterEach(() => {
  shell?.dispose()
  shell = null
  document.body.innerHTML = ''
  bus.reset()
  resetSim()
})

describe('encoding legend panel (R005)', () => {
  it('derived_from_table', () => {
    const { actions } = recordingActions()
    const ui = initUI(world, fakeRenderer(), actions, shell!.els)
    const lines = shell!.els.legend!.querySelectorAll('.legend-line')
    // One rendered row per table row, in table order.
    expect(lines).toHaveLength(ENCODING.length)
    expect(lines).toHaveLength(6)
    lines.forEach((line, i) => {
      const row = ENCODING[i]
      expect(row, `no table row at index ${i}`).toBeTruthy()
      const visual = line.querySelector('.legend-visual')
      const fact = line.querySelector('.legend-fact')
      const desc = line.querySelector('.legend-desc')
      expect(visual?.textContent).toBe(row.visual)
      expect(fact?.textContent).toBe(row.fact)
      expect(desc?.textContent).toBe(row.description)
      // Each row holds exactly the three spans: channel, fact, description.
      expect(line.children).toHaveLength(3)
    })
    // The accessor the panel reads maps the table in order, whole rows.
    expect(legendRows()).toEqual(ENCODING.map((e) => ({ visual: e.visual, fact: e.fact, description: e.description })))
    ui.dispose()
  })

  it('always_available', () => {
    const { actions, calls } = recordingActions()
    const ui = initUI(world, fakeRenderer(), actions, shell!.els)
    const toggle = shell!.els.legendToggle
    const panel = shell!.els.legendPanel
    // The shell mounts the button in the legend block, before the panel.
    expect(toggle).toBeTruthy()
    expect(toggle!.tagName).toBe('BUTTON')
    expect(toggle!.textContent).toBe('Legend')
    expect(toggle!.hasAttribute('data-legend-toggle')).toBe(true)
    expect(toggle!.getAttribute('aria-expanded')).toBe('true')
    expect(panel).toBeTruthy()
    expect(panel!.hasAttribute('hidden')).toBe(false)
    expect(toggle!.parentElement!.classList.contains('city-legend')).toBe(true)
    expect(toggle!.compareDocumentPosition(panel!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    // A click hides the panel and the aria state follows.
    toggle!.click()
    expect(panel!.hasAttribute('hidden')).toBe(true)
    expect(toggle!.getAttribute('aria-expanded')).toBe('false')
    // The next click shows it again.
    toggle!.click()
    expect(panel!.hasAttribute('hidden')).toBe(false)
    expect(toggle!.getAttribute('aria-expanded')).toBe('true')
    // The simulation never noticed: the dispatch spy saw no call of any
    // kind — no clock command, no speed command, no pause.
    expect(calls).toEqual([])
    ui.dispose()
  })
})
