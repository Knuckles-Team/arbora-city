/**
 * @file render2d.test.ts
 * @description The 2D schematic fallback (CITY-WORLD-R015): the same
 * city graph (plots, reserved-plot names, buildings, characters) reaches
 * the fallback renderer, the WebGL probe selects the renderer, and the
 * renderer exposes the full CityRenderer handle including dispose.
 * R096: the switchable economic overlays (RCI demand, service coverage,
 * congestion, land value, decay) paint the overlay canvas from the world.
 * R109: the pedestrian density heatmap reads the visible character count.
 * R113: the service coverage circles shrink and redden with underfunding.
 */
// spec: CITY-WORLD-R015, CITY-WORLD-R096, CITY-WORLD-R109, CITY-WORLD-R113
import { afterEach, describe, expect, it } from 'vitest'
import { FLEET_SNAPSHOT, fleetToConnectors } from '../../src/engine/core/ecosystem'
import { clearEconomy, getServiceNetworks, initEconomy } from '../../src/engine/core/economy'
import { mulberry32 } from '../../src/engine/core/prng'
import { init2D, supportsWebGL } from '../../src/engine/core/render2d'
import { initSim, resetSim, world } from '../../src/engine/core/sim'
import { stepCity } from '../../src/engine/runtime/cityRun'

function installRecording2D(): { texts: string[]; rects: number; images: number[][]; restore: () => void } {
  const texts: string[] = []
  const images: number[][] = []
  let rects = 0
  const original = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function getContext(
    this: HTMLCanvasElement,
    contextId: string,
    ...args: unknown[]
  ): RenderingContext | null {
    if (contextId === '2d') {
      const target: Record<string, unknown> = { canvas: this }
      return new Proxy(target, {
        get(t, prop) {
          if (prop in t) return (t as Record<string, unknown>)[prop as string]
          if (prop === 'fillText') return (text: unknown) => texts.push(String(text))
          if (prop === 'fillRect') return () => rects++
          if (prop === 'drawImage') return (_image: unknown, ...args: number[]) => images.push(args)
          return () => undefined
        },
      }) as unknown as RenderingContext
    }
    if (typeof original === 'function') {
      return (original as (id: string, ...a: unknown[]) => RenderingContext | null).call(this, contextId, ...args)
    }
    return null
  } as typeof HTMLCanvasElement.prototype.getContext
  return {
    texts,
    rects,
    images,
    restore: () => {
      HTMLCanvasElement.prototype.getContext = original
    },
  }
}

describe('supportsWebGL probe (R015)', () => {
  it('reports true when the test environment provides a GL context', () => {
    expect(supportsWebGL()).toBe(true)
  })

  it('reports false when no GL context can be created', () => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext
    try {
      expect(supportsWebGL()).toBe(false)
    } finally {
      HTMLCanvasElement.prototype.getContext = original
    }
  })

  it('reports false when context creation throws', () => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = (() => {
      throw new Error('no GL')
    }) as typeof HTMLCanvasElement.prototype.getContext
    try {
      expect(supportsWebGL()).toBe(false)
    } finally {
      HTMLCanvasElement.prototype.getContext = original
    }
  })
})

describe('init2D (R015)', () => {
  afterEach(() => {
    resetSim()
  })

  it('renders shared traffic without advancing or resetting the simulation', () => {
    initSim(fleetToConnectors(FLEET_SNAPSHOT))
    stepCity(1, 0.05)
    const fleet = world.traffic
    expect(fleet?.routes.length).toBe(28)
    const before = fleet!.routes.map((route) => route.motion.distance)
    const { restore } = installRecording2D()
    const container = document.createElement('div')
    document.body.appendChild(container)
    try {
      const first = init2D(container, world, { onSelect: () => undefined })
      first.render(0.05)
      first.dispose()
      const second = init2D(container, world, { onSelect: () => undefined })
      second.render(0.05)
      expect(world.traffic).toBe(fleet)
      expect(fleet!.routes.map((route) => route.motion.distance)).toEqual(before)
      stepCity(1, 0.05)
      expect(fleet!.routes.some((route, i) => route.motion.distance !== before[i])).toBe(true)
      second.dispose()
    } finally {
      container.remove()
      restore()
    }
  })

  it('fits the full 3D ground extent and zooms around the pointer', () => {
    initSim(fleetToConnectors(FLEET_SNAPSHOT))
    const { images, restore } = installRecording2D()
    const container = document.createElement('div')
    Object.defineProperty(container, 'clientWidth', { value: 900 })
    Object.defineProperty(container, 'clientHeight', { value: 900 })
    document.body.appendChild(container)
    try {
      const renderer = init2D(container, world, { onSelect: () => undefined })
      renderer.render(0.016)
      expect(images.at(-1)).toEqual([0, 0, 900, 900])
      renderer.setViewport?.({ x: 120, z: -80, verticalSpan: 180 })
      expect(renderer.getViewport?.()).toEqual({ x: 120, z: -80, verticalSpan: 180 })
      renderer.overview()
      renderer.render(0.016)
      const canvas = container.querySelector('canvas')!
      canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: -500, clientX: 450, clientY: 450, cancelable: true }))
      renderer.render(0.016)
      expect(images.at(-1)![2]).toBeGreaterThan(900)
      const beforePan = images.at(-1)![0]
      canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX: 450, clientY: 450 }))
      canvas.dispatchEvent(new PointerEvent('pointermove', { clientX: 500, clientY: 450 }))
      canvas.dispatchEvent(new PointerEvent('pointerup', { clientX: 500, clientY: 450 }))
      renderer.render(0.016)
      expect(images.at(-1)![0]).toBeCloseTo(beforePan + 50)
      renderer.overview()
      renderer.render(0.016)
      expect(images.at(-1)![2]).toBe(900)
      renderer.dispose()
    } finally {
      container.remove()
      restore()
    }
  })

  it('renders the same city graph the 3D view uses', () => {
    initSim(fleetToConnectors(FLEET_SNAPSHOT))
    const { texts, restore } = installRecording2D()
    try {
      const container = document.createElement('div')
      document.body.appendChild(container)
      const renderer = init2D(container, world, { onSelect: () => undefined })
      // 2D renderer + economic overlay canvas (R096).
      expect(container.children).toHaveLength(2)
      // The first child is the main 2D canvas; the second is the overlay.
      expect((container.children[0] as HTMLElement | null)?.tagName).toBe('CANVAS')

      renderer.render(0.016)
      // Every character of the shared world is drawn with its name.
      for (const ch of world.characters) {
        expect(texts).toContain(ch.name)
      }
      // Every built connector building is drawn with its name.
      expect(texts).toContain('Mealie')
      expect(texts).toContain('Arbora')
      // Reserved (not yet built) plots carry the connector's name label.
      expect(texts).toContain('Searxng')
      expect(texts).toContain('Uptime')
      restore()
      renderer.dispose()
      expect(container.children).toHaveLength(0)
    } finally {
      restore()
    }
  })

  it('exposes the full CityRenderer handle', () => {
    initSim(fleetToConnectors(FLEET_SNAPSHOT))
    const { restore } = installRecording2D()
    try {
      const container = document.createElement('div')
      document.body.appendChild(container)
      const renderer = init2D(container, world, { onSelect: () => undefined })
      expect(() => {
        renderer.render(0.016)
      }).not.toThrow()
      expect(() => {
        renderer.onResize(800, 600)
      }).not.toThrow()
      expect(() => {
        renderer.focus(0, 0)
      }).not.toThrow()
      expect(() => {
        renderer.overview()
      }).not.toThrow()
      expect(() => {
        renderer.setSelected({ kind: 'building', id: 'arbora' })
      }).not.toThrow()
      expect(() => {
        renderer.say('player', 'hello')
      }).not.toThrow()
      renderer.dispose()
    } finally {
      restore()
    }
  })

  it('selects characters and buildings by picking against the shared world', () => {
    initSim(fleetToConnectors(FLEET_SNAPSHOT))
    const { restore } = installRecording2D()
    try {
      const container = document.createElement('div')
      Object.defineProperty(container, 'clientWidth', { value: 800 })
      Object.defineProperty(container, 'clientHeight', { value: 600 })
      document.body.appendChild(container)
      let hit: unknown = null
      const renderer = init2D(container, world, {
        onSelect: (h) => {
          hit = h
        },
      })
      renderer.onResize(800, 600)
      const canvas = container.firstChild as HTMLCanvasElement
      // At full-island zoom, hide the nearby character markers to target the
      // building at the common world origin in the middle of the canvas.
      for (const character of world.characters) character.visible = false
      const center = { clientX: 400, clientY: 300 }
      canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX: center.clientX, clientY: center.clientY }))
      canvas.dispatchEvent(new PointerEvent('pointerup', { clientX: center.clientX, clientY: center.clientY }))
      expect(hit).toEqual({ kind: 'building', id: 'arbora' })
      renderer.dispose()
    } finally {
      restore()
    }
  })
})

// ---------------------------------------------------------------------------
// R096/R109/R113: the economic overlay passes on the overlay canvas
// ---------------------------------------------------------------------------

/** Everything a canvas recording needs to assert an overlay pass. */
interface CanvasRecord {
  fillStyles: string[]
  strokeStyles: string[]
  fillRects: number
  strokes: number
  fills: number
  arcs: number
  arcRadii: number[]
  fillTexts: string[]
}

/**
 * Records every 2D context per canvas: style assignments keep their order,
 * shape calls count. The overlay canvas is the stage's second canvas, so the
 * base scene and the overlay pass never mix in one record.
 */
function installOverlayRecording2D(): { records: Map<HTMLCanvasElement, CanvasRecord>; restore: () => void } {
  const original = HTMLCanvasElement.prototype.getContext
  const records = new Map<HTMLCanvasElement, CanvasRecord>()
  HTMLCanvasElement.prototype.getContext = function getContext(
    this: HTMLCanvasElement,
    contextId: string,
    ...args: unknown[]
  ): RenderingContext | null {
    if (contextId === '2d') {
      let record = records.get(this)
      if (!record) {
        record = { fillStyles: [], strokeStyles: [], fillRects: 0, strokes: 0, fills: 0, arcs: 0, arcRadii: [], fillTexts: [] }
        records.set(this, record)
      }
      const rec = record
      const target: Record<string | symbol, unknown> = { canvas: this }
      return new Proxy(target, {
        get(t, prop) {
          if (prop in t) return t[prop]
          if (prop === 'fillRect') return () => void rec.fillRects++
          if (prop === 'fillText') return (text: unknown) => void rec.fillTexts.push(String(text))
          if (prop === 'arc') return (_x: number, _y: number, radius: number) => void (rec.arcs++, rec.arcRadii.push(radius))
          if (prop === 'fill') return () => void rec.fills++
          if (prop === 'stroke') return () => void rec.strokes++
          return () => undefined
        },
        set(t, prop, value) {
          if (prop === 'fillStyle') rec.fillStyles.push(String(value))
          if (prop === 'strokeStyle') rec.strokeStyles.push(String(value))
          t[prop] = value
          return true
        },
      }) as unknown as RenderingContext
    }
    if (typeof original === 'function') {
      return (original as (id: string, ...a: unknown[]) => RenderingContext | null).call(this, contextId, ...args)
    }
    return null
  } as typeof HTMLCanvasElement.prototype.getContext
  return {
    records,
    restore: () => {
      HTMLCanvasElement.prototype.getContext = original
    },
  }
}

/** The renderer's only overlay switch: Ctrl+O cycles the overlay list. */
function cycleOverlay(presses = 1): void {
  for (let i = 0; i < presses; i++) {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'o', ctrlKey: true, cancelable: true }))
  }
}

/** A 800×600 stage with a known scale, plus its overlay canvas. */
function makeStage(): { container: HTMLDivElement; renderer: ReturnType<typeof init2D>; overlay: HTMLCanvasElement } {
  const container = document.createElement('div')
  Object.defineProperty(container, 'clientWidth', { value: 800 })
  Object.defineProperty(container, 'clientHeight', { value: 600 })
  document.body.appendChild(container)
  const renderer = init2D(container, world, { onSelect: () => undefined })
  renderer.onResize(800, 600)
  return { container, renderer, overlay: container.children[1] as HTMLCanvasElement }
}

/** A building with every field the 2D renderer reads. */
function renderBuilding(id: string, fields: Record<string, unknown>): (typeof world.buildings)[string] {
  return {
    id,
    x: 0,
    z: 0,
    kind: 'house',
    category: 'civic',
    w: 4,
    d: 4,
    rot: 0,
    color: 0x8899aa,
    name: id,
    fresh: 0,
    served: true,
    ...fields,
  } as unknown as (typeof world.buildings)[string]
}

describe('economic overlays (R096/R109/R113)', () => {
  afterEach(() => {
    resetSim()
    clearEconomy()
  })

  it('visual_overlays', () => {
    resetSim()
    initSim(fleetToConnectors(FLEET_SNAPSHOT))
    stepCity(1, 0.05) // the traffic fleet materialises on the first tick
    // A controlled building stock: one commercial lot and nothing else.
    world.buildings = { 'ov-store': renderBuilding('ov-store', { kind: 'store', category: 'commercial' }) }
    world.plots[0].buildingId = 'ov-store'
    // No pedestrians: every empty lot reads maximum residential demand.
    for (const ch of world.characters) ch.kind = 'ai'

    const { records, restore } = installOverlayRecording2D()
    const { container, renderer, overlay } = makeStage()
    try {
      const rec = records.get(overlay)!
      const plots = world.plots.length

      // --- RCI demand heatmap (overlay 1): green high, red low. ---
      cycleOverlay(1) // none → rci_demand
      renderer.render(0.016)
      expect(rec.fillRects).toBe(plots)
      // One store building: demand 1/3 → rgb(170,85,0); empty lots demand 1 → green.
      expect(rec.fillStyles[0]).toBe('rgb(170,85,0)')
      for (let i = 1; i < plots; i++) expect(rec.fillStyles[i]).toBe('rgb(0,255,0)')
      const rciStyles = [...rec.fillStyles]

      // --- Service coverage (overlay 2): covered green, uncovered dark red. ---
      cycleOverlay(1) // → service_coverage
      renderer.render(0.016)
      expect(rec.fillRects).toBe(2 * plots)
      expect(rec.fillStyles[plots]).toBe('rgb(0,255,0)') // the serviced lot
      for (let i = 1; i < plots; i++) expect(rec.fillStyles[plots + i]).toBe('rgb(179,77,0)')

      // --- Congestion (overlay 3): green → yellow → red as waiting grows. ---
      cycleOverlay(1) // → congestion
      for (const route of world.traffic!.routes) route.motion.waited = 0
      renderer.render(0.016)
      expect(rec.strokeStyles.at(-1)).toBe('#33cc33')
      for (const route of world.traffic!.routes) route.motion.waited = 2.5 // 0.5 of the 0–1 band
      cycleOverlay(11) // a full cycle returns to the same overlay
      renderer.render(0.016)
      expect(rec.strokeStyles.at(-1)).toBe('#cccc33')
      for (const route of world.traffic!.routes) route.motion.waited = 5 // saturates the band
      cycleOverlay(11)
      renderer.render(0.016)
      expect(rec.strokeStyles.at(-1)).toBe('#cc3333')

      // --- Land value (overlay 4): grey (0) → gold (100). ---
      cycleOverlay(1) // → land_value
      renderer.render(0.016)
      const landStyles = rec.fillStyles.slice(2 * plots)
      expect(landStyles).toHaveLength(plots)
      world.plots.forEach((plot, i) => {
        const dist = Math.sqrt(plot.x * plot.x + plot.z * plot.z)
        const lv = Math.max(0, Math.min(100, 100 - dist))
        const gold = lv / 100
        const r = Math.round(255 * gold + 128 * (1 - gold))
        const g = Math.round(215 * gold + 128 * (1 - gold))
        const b = Math.round(102 * gold + 128 * (1 - gold))
        expect(landStyles[i]).toBe(`rgb(${r},${g},${b})`)
      })
      expect(new Set(landStyles).size).toBeGreaterThan(1)

      // --- Decay (overlay 5): only run-down lots, in red. ---
      world.buildings['ov-old'] = renderBuilding('ov-old', { kind: 'house', fresh: 5 })
      world.plots[1].buildingId = 'ov-old'
      world.plots[2].construction = { connectorId: 'ov-connector', progress: 0.5, lastMilestone: 0 }
      cycleOverlay(1) // → decay
      renderer.render(0.016)
      expect(rec.fillStyles.slice(3 * plots)).toEqual(['#cc3333'])

      // --- Determinism: a fresh renderer over the same world redraws identically. ---
      const stage2 = makeStage()
      try {
        const rec2 = records.get(stage2.overlay)!
        cycleOverlay(1) // the fresh renderer's first overlay: rci_demand
        stage2.renderer.render(0.016)
        expect(rec2.fillStyles).toEqual(rciStyles)
      } finally {
        stage2.renderer.dispose()
        stage2.container.remove()
      }
    } finally {
      renderer.dispose()
      container.remove()
      restore()
    }
  })

  it('street_density', () => {
    resetSim()
    initSim(fleetToConnectors(FLEET_SNAPSHOT))
    const { records, restore } = installOverlayRecording2D()
    const { container, renderer, overlay } = makeStage()
    try {
      const rec = records.get(overlay)!
      cycleOverlay(9) // none → … → pedestrian_density
      renderer.render(0.016)
      const visible = world.characters.filter((ch) => ch.visible)
      expect(visible.length).toBeGreaterThan(0)
      // One density dot per visible character, in the heatmap yellow.
      expect(rec.arcs).toBe(visible.length)
      expect(rec.fills).toBe(visible.length)
      expect(rec.fillStyles.slice(0, visible.length).every((s) => s === 'rgba(255, 255, 0, 0.3)')).toBe(true)
      expect(rec.fillTexts.at(-1)).toBe(`Pedestrians: ${visible.length}`)

      // Night: characters go indoors — the heatmap thins with the count.
      const arcsBefore = rec.arcs
      for (const ch of world.characters) ch.visible = false
      cycleOverlay(11)
      renderer.render(0.016)
      expect(rec.arcs - arcsBefore).toBe(0)
      expect(rec.fillTexts.at(-1)).toBe('Pedestrians: 0')

      // Half the city back on the street: density follows the visible count.
      const half = Math.floor(world.characters.length / 2)
      for (const ch of world.characters.slice(0, half)) ch.visible = true
      const arcsAtHalf = rec.arcs
      cycleOverlay(11)
      renderer.render(0.016)
      expect(rec.arcs - arcsAtHalf).toBe(half)
      expect(rec.fillTexts.at(-1)).toBe(`Pedestrians: ${half}`)

      // Determinism: the same world redraws the same density.
      const arcsTwice = rec.arcs
      cycleOverlay(11)
      renderer.render(0.016)
      expect(rec.arcs - arcsTwice).toBe(half)
    } finally {
      renderer.dispose()
      container.remove()
      restore()
    }
  })

  it('service_visual', () => {
    resetSim()
    initSim(fleetToConnectors(FLEET_SNAPSHOT))
    clearEconomy()
    initEconomy(mulberry32(42))
    const networks = getServiceNetworks()
    expect(networks.length).toBeGreaterThan(0)

    const { records, restore } = installOverlayRecording2D()
    const { container, renderer, overlay } = makeStage()
    try {
      const rec = records.get(overlay)!
      cycleOverlay(8) // none → … → service_coverage_viz
      renderer.render(0.016)
      // One circle per service network, green while fully funded.
      expect(rec.arcs).toBe(networks.length)
      expect(rec.strokes).toBe(networks.length)
      expect(rec.strokeStyles).toEqual(networks.map(() => 'rgba(0, 200, 0, 0.35)'))
      const fullRadii = [...rec.arcRadii]
      const fireIdx = networks.findIndex((net) => net.type === 'fire')
      expect(fireIdx).toBeGreaterThanOrEqual(0)

      // Underfunding shrinks the circle (× budget) and reddens it (R113).
      networks[fireIdx].budget = 0.4
      cycleOverlay(11) // a full cycle returns to the same overlay
      renderer.render(0.016)
      expect(rec.arcRadii[networks.length + fireIdx]).toBeCloseTo(fullRadii[fireIdx] * 0.4, 6)
      expect(rec.strokeStyles[networks.length + fireIdx]).toBe('rgba(200, 0, 0, 0.35)')
      expect(rec.strokeStyles[networks.length + ((fireIdx + 1) % networks.length)]).toBe('rgba(0, 200, 0, 0.35)')

      // The borderline band (0.5–0.8) reads yellow at 0.6 of the radius.
      networks[fireIdx].budget = 0.6
      cycleOverlay(11)
      renderer.render(0.016)
      expect(rec.strokeStyles[2 * networks.length + fireIdx]).toBe('rgba(200, 200, 0, 0.35)')
      expect(rec.arcRadii[2 * networks.length + fireIdx]).toBeCloseTo(fullRadii[fireIdx] * 0.6, 6)
    } finally {
      renderer.dispose()
      container.remove()
      restore()
    }
  })
})
