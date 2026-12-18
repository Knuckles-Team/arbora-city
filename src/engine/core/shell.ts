/**
 * @file shell.ts
 * @description The DOM the city UI binds to, built with plain DOM calls so the
 * engine holds no UI framework (CITY-PACKAGE-R001.4). `createShell` mounts the
 * markup into a container and returns the elements `initUI` needs.
 */
import type { CityUiElements } from './types'

type Attrs = Record<string, string>

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value)
  for (const child of children) node.append(child)
  return node
}

const button = (label: string, className: string, extra: Attrs = {}): HTMLButtonElement =>
  el('button', { type: 'button', class: className, ...extra }, label)

const stat = (label: string, initial: string): { box: HTMLElement; value: HTMLSpanElement } => {
  const value = el('span', {}, initial)
  return { box: el('div', { class: 'stat' }, el('span', { class: 'stat-label' }, label), value), value }
}

/** The mounted shell: its root, the holder the renderer fills, and the UI element table. */
export interface CityShell {
  root: HTMLElement
  holder: HTMLElement
  booting: HTMLElement
  fps: HTMLSpanElement | null
  cameraBadge: HTMLSpanElement
  enterButton: HTMLButtonElement
  /** The `DEMO` badge; visible while the source is the demo source (CITY-SOURCE-R006). */
  demoBadge: HTMLElement
  els: CityUiElements
  dispose(): void
}

export function createShell(container: HTMLElement, options: { debugFps?: boolean } = {}): CityShell {
  // spec: CITY-PACKAGE-R001.5 -- the embed proof reads the mode badge by test id.
  const mode = el('span', { class: 'badge sim', 'data-testid': 'mode-badge', 'aria-label': 'Source mode' }, 'SIMULATED')
  // spec: CITY-SOURCE-R006 -- shown only while the source is the demo source.
  const demoBadge = el('span', { class: 'badge demo hidden', 'data-testid': 'demo-badge', 'aria-label': 'Demo city' }, 'DEMO')
  const activityBadge = el('span', { class: 'badge quiet' }, 'QUIET ACTIVITY')
  const clock = el('span', { class: 'city-clock' }, 'Day 1 · 09:00')
  const fps = options.debugFps
    ? el('span', { class: 'city-fps', 'data-testid': 'city-fps', 'aria-label': 'City frame rate' }, 'Measuring FPS…')
    : null
  const pop = stat('Population', '—')
  const know = stat('Knowledge', '0')
  const tools = stat('Tool calls', '0')
  const incidents = stat('Incidents', '0')
  const connectors = stat('Connectors', '—')
  const speedButtons = [0.5, 1, 1.25, 1.5, 2, 4, 8, 20].map((s) =>
    button(`${s}×`, s === 1 ? 'speed-btn active' : 'speed-btn', { 'data-speed': String(s) }),
  )
  speedButtons.push(button('Pause', 'speed-btn', { 'data-speed': '0' }))
  const speedBar = el('div', { class: 'speed' }, ...speedButtons)
  const header = el(
    'header',
    { class: 'city-topbar' },
    el('div', { class: 'brand' }, 'ARBORA CITY', el('span', { class: 'brand-sub' }, 'the living view of a governed agent platform')),
    mode,
    demoBadge,
    activityBadge,
    clock,
    ...(fps ? [fps] : []),
    el('div', { class: 'stats' }, pop.box, know.box, tools.box, incidents.box, connectors.box),
    speedBar,
  )

  const popList = el('ol', { class: 'pop-list' })
  const left = el('aside', { class: 'city-left', 'aria-label': 'Population' }, el('h2', {}, 'Population'), popList)

  const booting = el('div', { class: 'city-booting', role: 'status' }, 'Booting the city…')
  const banner = el('div', { class: 'city-banner hidden' }, 'Running on the deterministic simulation: no live fleet read')
  const btnDispatch = button('Dispatch task', 'btn')
  const btnOnboard = button('Onboard connector', 'btn')
  const btnOverview = button('Overview', 'btn ghost')
  const btnDemo = button('Demo: off', 'btn ghost', { 'aria-pressed': 'false' })
  const btnAudio = button('Sound: off', 'btn ghost', { 'aria-pressed': 'false' })
  const btnView3d = button('3D view', 'btn ghost', { 'aria-pressed': 'true' })
  const btnView2d = button('2D view', 'btn ghost', { 'aria-pressed': 'false' })
  const btnTour = button('Tour', 'btn ghost')
  const btnEdit = button('Edit layout', 'btn ghost', { 'aria-expanded': 'false' })
  const cameraBadge = el('span', { class: 'camera-mode-badge', 'aria-label': 'Camera mode: overview' }, 'Overview')
  const enterButton = button('Enter', 'btn ghost', { 'aria-pressed': 'false', style: 'display:none' })
  const editPanel = el('div', { class: 'edit-panel hidden', 'aria-label': 'Layout edit panel' })
  const scrubber = el('input', {
    id: 'city-scrubber',
    class: 'scrub-input',
    type: 'range',
    min: '0',
    max: '0',
    step: '5',
    value: '0',
  })
  const scrubberReadout = el('span', { class: 'scrub-readout' }, 'live 09:00')
  const controls = el(
    'div',
    { class: 'city-controls' },
    btnDispatch,
    btnOnboard,
    btnOverview,
    btnDemo,
    btnAudio,
    btnView3d,
    btnView2d,
    btnTour,
    btnEdit,
    cameraBadge,
    enterButton,
    editPanel,
    el(
      'div',
      { class: 'scrub' },
      el('label', { class: 'scrub-label', for: 'city-scrubber' }, 'Replay'),
      scrubber,
      scrubberReadout,
    ),
  )
  const holder = el('div', { class: 'city-holder' }, booting, banner, controls)

  const inspector = el('div', { class: 'city-inspector', 'aria-live': 'polite' })
  // spec: CITY-HUD-R005 — the legend is always available through this button;
  // it opens before the panel and starts expanded.
  const legendToggle = el(
    'button',
    { type: 'button', class: 'btn ghost legend-toggle', 'data-legend-toggle': '', 'aria-expanded': 'true' },
    'Legend',
  )
  const legend = el('div', { class: 'legend-panel' })
  const simBadge = el('div', { class: 'badge sim sim-badge' }, 'SIMULATED ACTIVITY')
  const feed = el('div', { class: 'feed-list' })
  const right = el(
    'aside',
    { class: 'city-right', 'aria-label': 'City details' },
    inspector,
    el('div', { class: 'city-legend' }, el('h2', {}, 'Legend'), legendToggle, legend),
    el('div', { class: 'city-feed' }, el('h2', {}, 'Activity'), simBadge, feed),
  )
  const tour = el('div', { class: 'city-tour' })
  const modal = el('div', { class: 'city-modal-backdrop' }, el('div', { class: 'city-modal' }))
  const root = el('div', { class: 'city-scope' }, header, el('div', { class: 'city-body' }, left, holder, right), tour, modal)
  container.append(root)

  const els: CityUiElements = {
    popList,
    inspector,
    feedList: feed,
    simBadge,
    activityBadge,
    clock,
    mode,
    banner,
    modal,
    legend,
    tour,
    statPop: pop.value,
    statKnow: know.value,
    statTools: tools.value,
    statIncidents: incidents.value,
    statConnectors: connectors.value,
    btnDispatch,
    btnOverview,
    btnOnboard,
    btnDemo,
    btnAudio,
    btnView2d,
    btnView3d,
    scrubber,
    scrubberReadout,
    btnTour,
    btnEdit,
    editPanel,
    speedButtons,
    speedBtn: null,
    layoutBtn: null,
    overlay: null,
    playPauseBtn: null,
    replayBtn: null,
    helpBtn: null,
    // spec: CITY-HUD-R005 — the legend button and the panel it toggles.
    legendToggle,
    legendPanel: legend,
    tourBtn: btnTour,
  }
  return { root, holder, booting, fps, cameraBadge, enterButton, demoBadge, els, dispose: () => root.remove() }
}

/** The text of the banner a demo city shows (CITY-SOURCE-R006). */
export const DEMO_BANNER = 'Demo city: no Arbora connection'

/** Label the source where the person looks: the `DEMO` badge and the banner show while the source is the demo source. */
export function labelSource(shell: Pick<CityShell, 'demoBadge' | 'els'>, kind: 'arbora' | 'demo'): void {
  // spec: CITY-SOURCE-R006
  shell.demoBadge.classList.toggle('hidden', kind !== 'demo')
  if (kind === 'demo' && shell.els.banner) {
    shell.els.banner.textContent = DEMO_BANNER
    shell.els.banner.classList.remove('hidden')
  }
}
