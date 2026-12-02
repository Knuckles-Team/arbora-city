/**
 * @file runtime.ts
 * @description `createCityRuntime`: the lifecycle of one mounted city
 * (CITY-PACKAGE-R001.4). It reads the fleet and the stored layout through the
 * injected `CitySource`, verifies the pinned assets, boots the simulation,
 * mounts the 3D or 2D renderer, binds the UI, runs the frame loop and frees
 * every resource on `dispose`. It holds no network code and no UI framework.
 */
import type { CitySource, WriteOutcome } from '../../source/citySource'
import { applyAction, type CityAction } from './actions'
import { readAssetJson, registerLazyPin, setAssetsBase, verifyPin } from './assets'
import { AUDIO_OVERVIEW_HEIGHT, createAudioEngine } from './audio'
import { setCatalog } from './catalog'
import { fleetToConnectorDefs, generateFleetFromSeed, type FleetServer } from './ecosystem'
import { bus, makeEvent, setMode, setTimeSource } from './events'
import { installCityFidelity, type CityFidelityHandle } from './fidelity'
import { derivedRoadGraph, nextDocument, validateEdit, type LayoutOverride } from './layoutEdit'
import { EXEMPT_NONKIT_PINS } from './provenance'
import { init2D, supportsWebGL } from './render2d'
import { init3D } from './render3d'
import { replayRun } from './replay'
import { createShell, type CityShell } from './shell'
import { setWorldSeed } from './worldgen'
import {
  advanceSubSteps,
  applyLayoutEdit,
  dispatchTask,
  initSim,
  onboardConnector,
  resetSim,
  setActivity as setSimActivity,
  SIM_SUBSTEP_GAME_S,
  SIM_SUBSTEPS_PER_FRAME_MAX,
  tickSim,
  world,
  type RecordedAction,
} from './sim'
import {
  initGovernance,
  type GovernanceHandle,
  tickGovernance,
} from './neural-governance/engine.js'
import type { CityActions, CityRenderDiagnostics, CityRenderer, SelectionHit } from './types'
import { initUI, type CityUi } from './ui'
import { assetsLockSchema, catalogSchema } from '../../source/schemas'

/** The simulation speeds the UI offers. */
export const SPEEDS = [0, 0.5, 1, 1.25, 1.5, 2, 4, 8, 20] as const

export type CityQuality = 'low' | 'medium' | 'high' | 'auto'

export interface MountOptions {
  /** Where every city read and write goes. The host injects it. */
  source: CitySource
  /** The directory the host serves the verified kit from. */
  kitBaseUrl: string
  quality?: CityQuality
  seed?: number
  reducedMotion?: boolean
  /** When true, play the galaxy-to-surface cinematic before the city renders. */
  playCinematic?: boolean
  /** Called when the cinematic completes and city UI should be restored. */
  onCinematicShow?: () => void
  /** Neural governance seed (0 = disabled). When > 0, the Governor is initialized with this seed. */
  governanceSeed?: number
}

/** What the host can read about the city at any time. */
export interface CitySnapshot {
  status: 'booting' | 'ready' | 'error'
  error?: string
  source: 'arbora' | 'demo'
  view: '3d' | '2d'
  speed: number
  activity: 'quiet' | 'demo'
  cameraMode: string
  clock: number
  day: number
  selection: SelectionHit | null
  quality: CityQuality
  seed: number
  reducedMotion: boolean
}

/** One measurement of the renderer. */
export interface PerfSample extends CityRenderDiagnostics {
  view: '3d' | '2d'
}

export interface ConfirmRequest {
  planRef: string
  summary: string
}

interface HandleEvents {
  state: CitySnapshot
  select: SelectionHit | null
  mode: { view: '3d' | '2d'; cameraMode: string }
  confirm: ConfirmRequest
}

export interface CityHandle {
  dispatch(action: CityAction): void
  getState(): CitySnapshot
  getPerf(): PerfSample
  on<E extends keyof HandleEvents>(event: E, listener: (payload: HandleEvents[E]) => void): () => void
  dispose(): void
}

const EMPTY_PERF: CityRenderDiagnostics = {
  tier: 'none',
  drawCalls: 0,
  triangles: 0,
  geometries: 0,
  textures: 0,
  programs: 0,
  avgFps: 0,
  floorFps: 0,
  slowFrames: 0,
}

/** SubtleCrypto, or null where the environment lacks it (non-secure origins, test doubles). */
function subtleCrypto(): SubtleCrypto | null {
  return (globalThis as { crypto?: Crypto }).crypto?.subtle ?? null
}

/**
 * Verify the pinned assets the renderer needs at startup. The kit is
 * registered and verified on demand. A missing or malformed lock file is a
 * typed, visible failure, never a silent skip; a pin whose license is outside
 * the allowlist is refused before any bytes are read.
 */
async function verifyAssets(): Promise<void> {
  let files: { bytes: number; sha256: string; license: string }[] = []
  let paths: string[] = []
  let allowlist: string[] = []
  try {
    const parsed = assetsLockSchema.safeParse(await readAssetJson('assets.lock.json'))
    if (!parsed.success) throw new Error('lockfile shape invalid')
    paths = Object.keys(parsed.data.files)
    files = paths.map((p) => parsed.data.files[p])
    allowlist = parsed.data.license_allowlist
  } catch (err) {
    bus.emit(makeEvent('asset.failed', {}, `assets.lock.json: ${String(err)}`))
    return
  }
  const refused = files.filter((f) => !allowlist.includes(f.license))
  if (refused.length) {
    for (const f of refused) {
      bus.emit(makeEvent('asset.failed', {}, `license "${f.license}" is outside the allowlist — pin refused`))
    }
    return
  }
  if (!subtleCrypto()) {
    bus.emit(makeEvent('asset.failed', {}, 'SHA-256 verification unavailable in this environment'))
    return
  }
  const catalogRead = (async (): Promise<void> => {
    try {
      const parsed = catalogSchema.safeParse(await readAssetJson('kit/catalog.json'))
      if (!parsed.success) throw new Error('catalog shape invalid')
      setCatalog(parsed.data.entries)
    } catch (err) {
      bus.emit(makeEvent('asset.failed', {}, `kit/catalog.json: ${String(err)}`))
    }
  })()
  const startup: Promise<unknown>[] = [catalogRead]
  paths.forEach((path, i) => {
    if (EXEMPT_NONKIT_PINS.includes(path)) startup.push(verifyPin(path, files[i]))
    else registerLazyPin(path, files[i])
  })
  await Promise.all(startup)
}

/** Build the runtime of one city inside `container`. */
export function createCityRuntime(container: HTMLElement, options: MountOptions): CityHandle {
  const { source } = options
  const quality = options.quality ?? 'auto'
  const seed = options.seed ?? 42
  const reducedMotion = options.reducedMotion ?? false
  const playCinematic = options.playCinematic ?? false
  const shell: CityShell = createShell(container)
  const holder = shell.holder
  const els = shell.els
  shell.root.dataset.quality = quality
  shell.root.dataset.reducedMotion = String(reducedMotion)
  setAssetsBase(options.kitBaseUrl)

  const listeners: { [E in keyof HandleEvents]: Set<(payload: HandleEvents[E]) => void> } = {
    state: new Set(),
    select: new Set(),
    mode: new Set(),
    confirm: new Set(),
  }
  const emit = <E extends keyof HandleEvents>(event: E, payload: HandleEvents[E]): void => {
    for (const fn of listeners[event]) fn(payload)
  }

  let disposed = false
  let governanceHandle: GovernanceHandle | null = null
  let status: CitySnapshot['status'] = 'booting'
  let errorText: string | undefined
  let raf = 0
  let renderer: CityRenderer | null = null
  let kept3d: CityRenderer | null = null
  let ui: CityUi | null = null
  let observer: ResizeObserver | null = null
  let fidelity: CityFidelityHandle | null = null
  let view: '3d' | '2d' = '3d'
  let speed = 1
  let simAccum = 0
  let selection: SelectionHit | null = null
  let bootFleet: FleetServer[] = []
  let historyActions: RecordedAction[] = []
  let scrubTimer: ReturnType<typeof setTimeout> | null = null
  let lastEnterKey = 0
  let lastStateEmit = 0
  const actionKey = (a: RecordedAction): string => `${a.kind}:${a.ts}:${a.target ?? ''}`

  const audio = createAudioEngine(() => (typeof AudioContext === 'undefined' ? null : new AudioContext()))
  const unsubscribeCues = bus.subscribe((e) => {
    audio.cue(e.type)
  })

  const snapshot = (): CitySnapshot => ({
    status,
    error: errorText,
    source: source.kind,
    view,
    speed,
    activity: world.activity,
    cameraMode: world.cameraMode,
    clock: Math.round(world.clock),
    day: world.day,
    selection,
    quality,
    seed,
    reducedMotion,
  })
  const emitState = (): void => {
    emit('state', snapshot())
  }

  const syncSpeedButtons = (): void => {
    for (const b of els.speedButtons ?? []) b.classList.toggle('active', Number(b.dataset.speed) === speed)
  }
  const syncViewButtons = (): void => {
    els.btnView2d?.setAttribute('aria-pressed', String(view === '2d'))
    els.btnView3d?.setAttribute('aria-pressed', String(view === '3d'))
  }

  const onSelect = (hit: SelectionHit | null): void => {
    selection = hit
    ui?.select(hit)
    emit('select', hit)
  }

  const fallbackTo2D = (): void => {
    if (view !== '3d' || kept3d || disposed) return
    kept3d = renderer
    view = '2d'
    renderer = init2D(holder, world, { onSelect })
    const viewport = kept3d?.getViewport?.()
    if (viewport) renderer.setViewport?.(viewport)
    ui?.setRenderer(renderer)
    syncViewButtons()
    emit('mode', { view, cameraMode: world.cameraMode })
  }
  const resume3D = (): void => {
    if (!kept3d || disposed) return
    const keep = kept3d
    kept3d = null
    const viewport = renderer?.getViewport?.()
    renderer?.dispose()
    renderer = keep
    if (viewport) renderer.setViewport?.(viewport)
    view = '3d'
    renderer.resync?.()
    ui?.setRenderer(renderer)
    syncViewButtons()
    emit('mode', { view, cameraMode: world.cameraMode })
  }
  const ctxLostOpts = { onContextLost: fallbackTo2D, onContextRestored: resume3D }

  async function swapView(next: '3d' | '2d'): Promise<void> {
    if (view === next || disposed) return
    if (kept3d && next === '3d') return
    const prev = renderer
    let nextR: CityRenderer
    let actualView = next
    if (next === '2d') {
      nextR = init2D(holder, world, { onSelect })
      kept3d = null
    } else {
      try {
        nextR = await init3D(holder, world, {
          onSelect,
          ...ctxLostOpts,
          playCinematic,
          cinematicSeed: seed,
          onCinematicShow: options.onCinematicShow,
        })
      } catch {
        nextR = init2D(holder, world, { onSelect })
        actualView = '2d'
      }
    }
    if (disposed) {
      nextR.dispose()
      return
    }
    const viewport = prev?.getViewport?.()
    if (viewport) nextR.setViewport?.(viewport)
    renderer = nextR
    view = actualView
    prev?.dispose()
    ui?.setRenderer(nextR)
    syncViewButtons()
    emit('mode', { view, cameraMode: world.cameraMode })
  }

  const toggleFirstPerson = (): void => {
    if (!renderer) return
    if (world.cameraMode === 'enterable') {
      renderer.exitInterior?.()
      return
    }
    if (selection?.kind === 'building') {
      const b = world.buildings[selection.id]
      if (b.rooms.length > 0) {
        world.cameraMode = 'enterable'
        renderer.enterInterior?.(selection.id)
        return
      }
    }
    world.cameraMode = 'first-person'
  }
  const onEnterKey = (e: KeyboardEvent): void => {
    if (e.code !== 'KeyE' && e.code !== 'Enter') return
    const now = performance.now()
    if (now - lastEnterKey < 300) return
    lastEnterKey = now
    const target = e.target as HTMLElement | null
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
    toggleFirstPerson()
  }
  document.addEventListener('keydown', onEnterKey)

  /** The outcome of a layout write: apply a stored document, or ask the host to confirm. */
  function settleWrite(outcome: WriteOutcome, edit: { kind: string; buildingId?: string }, fallback: LayoutOverride) {
    if (outcome.status === 'preview') {
      emit('confirm', { planRef: outcome.planRef, summary: outcome.summary })
      return { ok: true as const }
    }
    const stored = (outcome.value as LayoutOverride | null) ?? fallback
    applyLayoutEdit(stored)
    world.layoutDoc = stored
    if (renderer?.setRoads && world.roadGraph) renderer.setRoads(world.roadGraph)
    bus.emit(makeEvent('layout.edited', edit.buildingId ? { building: edit.buildingId } : {}, `Layout edit saved: ${edit.kind}`))
    ui?.refresh()
    return { ok: true as const }
  }

  const actions: CityActions = {
    dispatch: () => dispatchTask(),
    onboard: (id) => {
      onboardConnector(id)
    },
    focus: (x, z) => renderer?.focus(x, z),
    overview: () => renderer?.overview(),
    setSelected: (hit) => renderer?.setSelected(hit),
    speed: (v) => {
      if (!SPEEDS.includes(v as (typeof SPEEDS)[number])) return
      speed = v
      syncSpeedButtons()
    },
    setActivity: (mode) => {
      setSimActivity(mode)
      ui?.refresh()
    },
    setView: (v) => {
      if (kept3d && v === '3d') return
      void swapView(v)
    },
    scrub: (offsetS) => {
      if (disposed) return
      if (scrubTimer) clearTimeout(scrubTimer)
      scrubTimer = setTimeout(() => {
        scrubTimer = null
        if (disposed) return
        const merged = new Map<string, RecordedAction>()
        for (const a of historyActions) merged.set(actionKey(a), a)
        for (const a of world.actions) merged.set(actionKey(a), a)
        historyActions = [...merged.values()].sort((a, b) => a.ts - b.ts)
        replayRun(historyActions, {
          durationGameS: Math.max(0, Math.round(offsetS)),
          dtGame: 5,
          fleet: bootFleet,
          layout: world.layoutDoc ?? undefined,
        })
        renderer?.resync?.()
        if (renderer?.setRoads && world.roadGraph) renderer.setRoads(world.roadGraph)
        ui?.refresh()
      }, 250)
    },
    setAudio: (on) => {
      if (disposed) return
      if (on) void audio.enable()
      else audio.disable()
      els.btnAudio?.setAttribute('aria-pressed', String(on))
      if (els.btnAudio) els.btnAudio.textContent = on ? 'Sound: on' : 'Sound: off'
    },
    enterBuilding: (buildingId) => renderer?.enterInterior?.(buildingId),
    exitInterior: () => renderer?.exitInterior?.(),
    toggleFirstPerson,
    startTour: () => ui?.startTour(),
    layoutEdit: async (edit) => {
      const verdict = validateEdit(edit, world, world.roadGraph ?? derivedRoadGraph())
      if (!verdict.ok) return { ok: false, reason: verdict.reason }
      if (!source.capabilities.edits) return { ok: false, reason: 'unavailable' }
      try {
        const doc = nextDocument(world.layoutDoc, edit, world)
        const outcome = await source.saveEdits(doc)
        if (disposed) return { ok: true }
        return settleWrite(outcome, { kind: edit.kind, buildingId: 'buildingId' in edit ? edit.buildingId : undefined }, doc)
      } catch {
        return { ok: false, reason: 'unavailable' }
      }
    },
    openDialogue: () => ui?.refresh(),
    sendDialogue: () => ui?.refresh(),
    closeDialogue: () => ui?.refresh(),
    npcDialogue: (npcId) =>
      Promise.resolve({
        npcId,
        npcName: '',
        role: '',
        district: '',
        response: 'No dialogue is available',
        emotion: 'neutral' as const,
        gesture: 'nod' as const,
        duration: 0,
      }),
    npcNearby: () => [],
  }

  async function boot(): Promise<void> {
    let fleet = generateFleetFromSeed(seed)
    let layoutDoc: LayoutOverride | null = null
    try {
      fleet = await source.fleet()
      layoutDoc = await source.layout()
    } catch (err) {
      if (disposed) return
      status = 'error'
      errorText = err instanceof Error ? err.message : String(err)
      shell.booting.textContent = `The city cannot read its source: ${errorText}`
      emitState()
      return
    }
    if (disposed) return
    bootFleet = fleet
    setTimeSource(() => world.clock)
    setMode(source.kind === 'arbora' ? 'live' : 'simulated')
    // Use the source's seed if available (demo source always has one),
    // otherwise fall back to the passed mount seed (defaults to 42).
    const activeSeed = (source as any).seed ?? seed
    // Override the world seed so the layout, buildings, and connectors all
    // use the same seed as the cinematic (Fix 3).
    setWorldSeed(activeSeed)
    await verifyAssets()
    if (disposed) return
    initSim(fleetToConnectorDefs(fleet, activeSeed))
    if (layoutDoc) applyLayoutEdit(layoutDoc)

    view = supportsWebGL() ? '3d' : '2d'
    if (view === '3d') {
      try {
        renderer = await init3D(holder, world, {
          onSelect,
          ...ctxLostOpts,
          playCinematic,
          cinematicSeed: activeSeed,
          onCinematicShow: options.onCinematicShow,
        })
      } catch {
        view = '2d'
        renderer = init2D(holder, world, { onSelect })
      }
    } else {
      renderer = init2D(holder, world, { onSelect })
    }
    if (disposed) {
      renderer.dispose()
      return
    }
    shell.booting.remove()
    shell.root.dataset.renderer = view
    status = 'ready'

    if (import.meta.env.DEV) {
      fidelity = installCityFidelity({
        core: () => renderer?.fidelity ?? null,
        view: () => view,
        mode: () => (source.kind === 'arbora' ? 'LIVE' : 'SIMULATED'),
        actions: () => actions,
        world,
        viewport: () => ({ width: holder.clientWidth, height: holder.clientHeight }),
      })
    }
    ui = initUI(world, renderer, actions, els)

    // Initialize neural governance (optional — enabled when governanceSeed is set)
    const govSeed = ((options as any).governanceSeed ?? 0) || seed
    if (govSeed > 0) {
      try {
        const vizCanvas = document.getElementById('ce-gov-viz') as HTMLCanvasElement | null
        if (vizCanvas) {
          governanceHandle = initGovernance({
            seed: govSeed,
            settlementCount: 4,
            vizCanvas,
          })
        }
      } catch {
        // Governance not available — continue without it
      }
    }
    syncSpeedButtons()
    syncViewButtons()
    observer = new ResizeObserver(() => {
      try {
        if (renderer && holder && holder.clientWidth > 0 && holder.clientHeight > 0) {
          renderer.onResize(holder.clientWidth, holder.clientHeight)
        }
      } catch {
        // Silently ignore resize errors — they are non-fatal
      }
    })
    observer.observe(holder)

    let last = performance.now()
    let audioClock = 0
    const frame = (now: number): void => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      audioClock += dt
      if (audioClock >= 0.25) {
        audioClock = 0
        audio.update(renderer?.fidelity?.camera.position.y ?? AUDIO_OVERVIEW_HEIGHT, false)
      }
      if (speed > 0) {
        const { run, pending } = advanceSubSteps(
          simAccum,
          dt * world.timeScale * speed,
          SIM_SUBSTEP_GAME_S,
          SIM_SUBSTEPS_PER_FRAME_MAX,
        )
        simAccum = pending
        for (let i = 0; i < run; i++) {
          tickSim(
            SIM_SUBSTEP_GAME_S,
            SIM_SUBSTEP_GAME_S / world.timeScale,
            SIM_SUBSTEP_GAME_S / (world.timeScale * speed),
          )
          // Neural governance tick (after each simulation substep)
          if (governanceHandle) {
            tickGovernance()
          }
        }
      }
      // Render governance viz panel (always, even when speed === 0)
      if (governanceHandle) {
        governanceHandle.renderVizFrame()
      }
      renderer?.render(dt)
      ui?.tick(dt)
      const canEnter = selection?.kind === 'building' ? world.buildings[selection.id].rooms.length > 0 : false
      shell.enterButton.style.display = canEnter || world.cameraMode === 'enterable' ? '' : 'none'
      shell.enterButton.textContent = world.cameraMode === 'enterable' ? 'Exit' : 'Enter'
      if (now - lastStateEmit >= 1000) {
        lastStateEmit = now
        emitState()
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    shell.enterButton.addEventListener('click', () => {
      if (world.cameraMode === 'enterable') actions.exitInterior()
      else actions.toggleFirstPerson()
    })
    emitState()
    try {
      if (!window.sessionStorage.getItem('arbora-city.tour')) ui.startTour()
    } catch {
      ui.startTour()
    }
  }
  void boot()

  return {
    dispatch(action) {
      if (disposed) return
      if (action.type === 'confirm') {
        void source.confirm(action.planRef).then(
          (outcome) => {
            if (!disposed && outcome.status === 'done' && outcome.value) {
              applyLayoutEdit(outcome.value as LayoutOverride)
              ui?.refresh()
            }
          },
          () => undefined,
        )
        return
      }
      applyAction(actions, action)
      emitState()
    },
    getState: snapshot,
    getPerf: () => ({ ...(renderer?.diagnostics?.() ?? EMPTY_PERF), view }),
    on(event, listener) {
      const set = listeners[event] as Set<typeof listener>
      set.add(listener)
      return () => {
        set.delete(listener)
      }
    },
    dispose() {
      if (disposed) return
      disposed = true
      cancelAnimationFrame(raf)
      if (scrubTimer) clearTimeout(scrubTimer)
      observer?.disconnect()
      document.removeEventListener('keydown', onEnterKey)
      kept3d?.dispose()
      renderer?.dispose()
      fidelity?.dispose()
      unsubscribeCues()
      audio.dispose()
      ui?.dispose()
      source.close()
      for (const set of Object.values(listeners)) (set as Set<unknown>).clear()
      shell.dispose()
      resetSim()
      bus.reset()
    },
  }
}
