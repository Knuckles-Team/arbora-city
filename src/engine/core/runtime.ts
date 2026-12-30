/**
 * @file runtime.ts
 * @description `createCityRuntime`: the lifecycle of one mounted city
 * (CITY-PACKAGE-R001.4). It reads the fleet and the stored layout through the
 * injected `CitySource`, verifies the pinned assets, boots the simulation,
 * mounts the 3D or 2D renderer, binds the UI, runs the frame loop and frees
 * every resource on `dispose`. It holds no network code and no UI framework.
 */
import type { CitySource } from '../../source/citySource'
import type { CityAction } from './actions'
import { pinsInFlight, readAssetJson, registerLazyPin, setAssetsBase, verifyPin } from './assets'
import { AUDIO_OVERVIEW_HEIGHT, createAudioEngine } from './audio'
import { setCatalog } from './catalog'
import { FLEET_SNAPSHOT } from './ecosystem'
import { burningBuildingIds, sceneEffects, type SourceEvent } from './effects'
import type { WeatherView } from '../render/weather'
import type { SceneForms } from '../forms/sceneForms'
// spec: CITY-AVATAR-R010.4
import { CinematicMachine } from '../avatar/cameras/cinematic'
// spec: CITY-ACCESS-R001.1
import { motionPolicy } from '../access/motion'
import { bus, makeEvent, setMode, setTimeSource } from './events'
import { installCityFidelity, type CityFidelityHandle } from './fidelity'
import { setAvatarWorldSeed } from '../avatar'
import { derivedRoadGraph, emptyLayoutOverride, nextDocument, validateEdit, type LayoutOverride } from './layoutEdit'
import { EXEMPT_NONKIT_PINS } from './provenance'
import { init2D, supportsWebGL } from './render2d'
import { init3D } from './render3d'
import { createShell, labelSource, type CityShell } from './shell'
import { eventTail, LAG_FRAMES, NumberRing, percentile, samplePerf, tickRate } from './perf'
import { AGENT_STATES, resetSim, world, type RecordedAction } from './sim'
import type { CityActions, CityRenderDiagnostics, CityRenderer, DebugMod, DebugMods, DebugSample, DebugSelection, EngineNumbers, PerfSample, SelectionHit } from './types'
import { initUI, type CityUi } from './ui'
import { createNpcDialogueManager } from './npcDialogue'
import { answerQuery, type CityQuery, type QueryManager } from './queries'
import { readContext, type ContextBuilding, type ContextCharacter, type ContextEvent } from './readContext'
import { modeRefusal } from '../arch/wasm'
import { loadCatalog } from '../mapping/catalog'
import { roleFor, type ConnectorClassEntry, type RoleResult } from '../mapping/roles'
import { exportBugReport } from '../runtime/bugReport'
import type { InputLogEntry, InputLogHeader } from '../runtime/inputLog'
import { probeWebgpuAdapter, selectProfile, type ProfileName } from '../arch/profiles'
import type { DigestRecord } from '../runtime/replay'
import type { EngineRefusal, SimMessage } from '../runtime/messages'
import { startSim, type SimClient, type SimInit } from '../runtime/simClient'
import { loadDemoSave, readDemoSave, saveCity, writeDemoSave, type CitySave, type SaveContext } from '../runtime/save'
import { deserializeSimState } from '../runtime/simStateJson'
import { selectTransport, type SnapshotTransportKind } from '../runtime/transport'
import { createWorldMirror, type WorldApplied } from '../runtime/worldSync'
import { TICK_MS } from '../runtime/constants'
import { capturePlayerAction } from '../perf/activity'
import { assetsLockSchema, anyCatalogSchema, KIT_LICENCE_ALLOWLIST, kitLockSchema } from '../../source/schemas'
import { createController, refusalText, type CityController } from '../control/controller'
import type { DebugResult } from '../control/debugCommands'
import type { ActionDescriptor } from '../control/descriptors'
import { CONTROL_TICK_S, type InputBatchResult, type InputOwner } from '../control/inputBatch'
import type { Observation } from '../control/observe'
import type { PlayerCommandResult, Rejection } from '../control/playerCommands'
import { createPlayerSurface, type LogEntry } from '../control/playerSurface'
import { loadMods, type ModLoadResult, type ModDirectoryReader } from '../mods/load'
import type { RowsReader } from '../mods/tables'
import { transitionBoot, type BootState, type BootEvent } from './bootStatusMachine'

/** The simulation speeds the UI offers. */
export const SPEEDS = [0, 0.5, 1, 1.25, 1.5, 2, 4, 8, 20] as const

export type CityQuality = 'low' | 'medium' | 'high' | 'auto'

/** The host's mod-loading option: where the mods live and how they are read (CITY-PACKAGE-R007.4). */
export interface CityModsOption {
  /** The directory the host serves the mods from. */
  dir: string
  /** The running package version; the validator checks the engine range against it. */
  packageVersion: string
  /** The reader the host injects (the engine never reads a file). */
  reader: ModDirectoryReader
  /** The rows reader the host injects; omitted means no mod contributes rows. */
  rows?: RowsReader
}

export interface MountOptions {
  /** Where every city read and write goes. The host injects it. */
  source: CitySource
  /** The directory the host serves the verified kit from. */
  kitBaseUrl: string
  quality?: CityQuality
  /** The seed of the world this mount runs. Required: every mount names its world seed (CITY-PACKAGE-R001.4, CITY-PACKAGE-R004.2). */
  seed: number
  reducedMotion?: boolean
  /** The in-game time of day the city starts at, in seconds since midnight (CITY-PACKAGE-R004.3). */
  startTime?: number
  /** The starting speed, one of `SPEEDS`; 0 starts paused. */
  speed?: number
  /** Forces the snapshot transport; `auto` (the default) selects `shared` on an isolated page (CITY-RUNTIME-R001.3). */
  snapshotTransport?: 'auto' | 'transfer'
  /** The local sandbox: enables the sandbox-only debug commands (CITY-CONTROL-R004.4). */
  sandbox?: boolean
  /** `record=1`: keep the whole run in the input log for the bug report (CITY-RUNTIME-R002.7). */
  record?: boolean
  /** `hud=debug`: open the Debug section at mount (CITY-PERF-R011.6). */
  debugView?: boolean
  /** `hud=perf`: open the performance HUD at mount (CITY-PERF-R007). */
  perfView?: boolean
  /** The device profile; absent means the device picks one (CITY-ARCH-R016). */
  profile?: ProfileName
  /** The mods the host serves, loaded before the first frame (CITY-PACKAGE-R007.4). Absent means no mod loads. */
  mods?: CityModsOption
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
  /** The scenario the demo source plays, or null (CITY-PACKAGE-R004.4). */
  scenario: { id: string; title: string } | null
  /** At most 50 characters (CITY-PACKAGE-R011). */
  characters: ContextCharacter[]
  /** At most 200 buildings (CITY-PACKAGE-R011). */
  buildings: ContextBuilding[]
  /** The last 20 events of the bus (CITY-PACKAGE-R011). */
  recentEvents: ContextEvent[]
  /** The scenario player's state, or null without a scenario (CITY-SOURCE-R011.2). */
  scenarioState: string | null
  /** Simulation ticks since the run started (CITY-RUNTIME-R002.2). */
  tick: number
  /** The buildings an alert has set on fire, sorted (CITY-MAPPING-R002.10). */
  burningBuildingIds: string[]
  /** The city form of every capability, as the simulation worker holds it (CITY-MAPPING-R002.2 to R002.31). */
  forms: SceneForms
  /** The weather machine's view: its state, the one it leaves and the blend (CITY-RENDER-R002.3). */
  weather: WeatherView
  /** The `DEMO` badge reads this while the source is the demo source (CITY-SOURCE-R006). */
  badge: 'DEMO' | null
}

export type { PerfSample }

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
  /** A bounded observation of what the player may see (CITY-CONTROL-R004.1). */
  observe(): Observation
  /** One discrete player verb (CITY-CONTROL-R004.2). */
  command(cmd: unknown): PlayerCommandResult
  /** Up to 20 input samples through the person's input loop (CITY-CONTROL-R004.3). */
  inputBatch(samples: unknown): Promise<InputBatchResult>
  acquireInput(): Rejection | null
  releaseInput(): void
  /** The player verbs, `observe` and `inputBatch` for the host to register (CITY-CONTROL-R004.5). */
  describeActions(): readonly ActionDescriptor[]
  /** Diagnostics, and the sandbox-only commands (CITY-CONTROL-R004.4). */
  debug(name: string, args?: unknown): DebugResult
  /** Every applied action and input change with its control tick (CITY-CONTROL-R004.6). */
  commandLog(): readonly LogEntry[]
  /** Apply logged actions again through the same surface; returns how many applied. */
  replay(log: readonly LogEntry[]): number
  getState(): CitySnapshot
  /** A call that returns a value: nearby NPCs or one NPC's reply (CITY-PACKAGE-R012). */
  query(q: CityQuery): Promise<unknown>
  getPerf(): PerfSample
  /** What the Debug section shows (CITY-PERF-R011.6). */
  getDebug(): DebugSample
  /** The mods the mount loaded, or null when none were served (CITY-PACKAGE-R007.4). */
  getMods(): ModLoadResult | null
  /** The one control controller over the source; the control panels and the host act through it (CITY-SOURCE-R010.5). */
  control(): CityController
  on<E extends keyof HandleEvents>(event: E, listener: (payload: HandleEvents[E]) => void): () => void
  dispose(): void
}

// spec: CITY-CONTROL-R006
/** Every `CityHandle` method, checked exhaustive by the type checker. */
export const HANDLE_METHODS = [
  'dispatch',
  'observe',
  'command',
  'inputBatch',
  'acquireInput',
  'releaseInput',
  'describeActions',
  'debug',
  'commandLog',
  'replay',
  'getState',
  'query',
  'getPerf',
  'getDebug',
  'getMods',
  'control',
  'on',
  'dispose',
] as const satisfies readonly (keyof CityHandle)[]

type MissingHandleMethod = Exclude<keyof CityHandle, (typeof HANDLE_METHODS)[number]>
/** Fails to compile when a `CityHandle` method is missing from `HANDLE_METHODS`. */
export const HANDLE_METHODS_EXHAUSTIVE: MissingHandleMethod extends never ? true : never = true

const EMPTY_PERF: CityRenderDiagnostics = {
  tier: 'none',
  backend: null,
  drawCalls: 0,
  triangles: 0,
  geometries: 0,
  textures: 0,
  programs: 0,
  avgFps: 0,
  floorFps: 0,
  slowFrames: 0,
  animationMs: 0,
  skinnedVisible: 0,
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
  let catalogFile = 'kit/catalog.json'
  try {
    const raw = await readAssetJson('assets.lock.json')
    const kit = kitLockSchema.safeParse(raw)
    if (kit.success) {
      // the lock the kit build writes: a file the build made is the kit's own, an imported source names its licence
      paths = kit.data.map((f) => `city-assets/${f.file}`)
      files = kit.data.map((f) => ({ bytes: f.bytes, sha256: f.sha256, license: f.licence ?? 'kit' }))
      allowlist = ['kit', ...KIT_LICENCE_ALLOWLIST]
      catalogFile = 'catalog.json'
    } else {
      const parsed = assetsLockSchema.safeParse(raw)
      if (!parsed.success) throw new Error('lockfile shape invalid')
      paths = Object.keys(parsed.data.files)
      files = paths.map((p) => parsed.data.files[p])
      allowlist = parsed.data.license_allowlist
    }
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
      const parsed = anyCatalogSchema.safeParse(await readAssetJson(catalogFile))
      if (!parsed.success) throw new Error('catalog shape invalid')
      setCatalog(parsed.data.entries)
    } catch (err) {
      bus.emit(makeEvent('asset.failed', {}, `${catalogFile}: ${String(err)}`))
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
  const seed = options.seed
  // The avatar's world queries — ground height, walkable water — sample the mounted seed.
  setAvatarWorldSeed(seed)
  // spec: CITY-ACCESS-R001.1 — the one motion policy resolves once at mount:
  // the query, the mount option and the R001.6 setting (until R001.7 wires it)
  // all feed it, and every moving presentation reads it.
  const motion = motionPolicy({ mountOption: options.reducedMotion ?? false })
  const reducedMotion = motion.reducedMotion
  // spec: CITY-AVATAR-R010.4 — the cinematic machine refuses Play while the
  // policy says reduced motion.
  const cinematic = new CinematicMachine({ reducedMotion })
  const sandbox = options.sandbox ?? false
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
  // The boot status machine (Booting -> Ready | Error): every status change goes
  // through the table; the snapshot reads the machine's current state.
  let bootState: BootState = 'Booting'
  const statusOf = (): CitySnapshot['status'] => (bootState === 'Ready' ? 'ready' : bootState === 'Error' ? 'error' : 'booting')
  const setStatus = (event: BootEvent): void => {
    bootState = transitionBoot(bootState, event)
  }
  let errorText: string | undefined
  let modsResult: ModLoadResult | null = null
  let raf = 0
  let renderer: CityRenderer | null = null
  let kept3d: CityRenderer | null = null
  let ui: CityUi | null = null
  let observer: ResizeObserver | null = null
  let fidelity: CityFidelityHandle | null = null
  let view: '3d' | '2d' = '3d'
  let speed = SPEEDS.includes(options.speed as (typeof SPEEDS)[number]) ? (options.speed as number) : 1
  let resumeSpeed = speed > 0 ? speed : 1
  let controlAccum = 0
  let lastFrameMs = 0
  let eventCursor = 0
  let selection: SelectionHit | null = null
  let historyActions: RecordedAction[] = []
  let scrubTimer: ReturnType<typeof setTimeout> | null = null
  let lastEnterKey = 0
  let lastStateEmit = 0
  const actionKey = (a: RecordedAction): string => `${a.kind}:${a.ts}:${a.target ?? ''}`

  // spec: CITY-RUNTIME-R002.2, CITY-RUNTIME-R002.5 -- the session's fixed numbers and the digests of this run.
  const record = options.record ?? false
  // spec: CITY-PERF-R014.3, CITY-ARCH-R016 -- the profile of this session is chosen once, in boot(): the
  // `phone-native` condition asks whether a WebGPU adapter answered, and that answer is async. The crowd cap
  // goes into the input log header and the worker's init from there; the tier controller changes render work
  // only and never this. The header is the session's; boot() replaces it before any reader can run
  // (downloadReport is guarded by the sim, which boot() sets after the assignment).
  let header!: InputLogHeader
  let bootStart: { timeOfDayS: number; speed: number; layout: LayoutOverride | null } = { timeOfDayS: 0, speed, layout: null }
  // spec: CITY-RUNTIME-R001.1, CITY-RUNTIME-R002.5, CITY-ARCH-R020.6 -- the simulation worker owns the city world.
  // Every state-changing call below is one command to it; the worker logs it at its own tick, posts a digest every
  // 100 ticks and posts the world after every tick, which the mirror patches into `world` in place.
  let sim: SimClient | null = null
  // spec: CITY-RUNTIME-R003.2 -- the init options of this run, and the pending save export.
  let bootInit: Omit<SimInit, 'type'> | null = null
  let saveExportPending = false
  const simDigests: DigestRecord[] = []
  let engineRefusals: EngineRefusal[] = []
  // spec: CITY-PERF-R014.4 -- the engine numbers of the last snapshot the worker posted
  let engineNumbers: EngineNumbers = { physicsTickMs: 0, crowdTickMs: 0, crowdAgents: 0, wasmMemoryMiB: 0 }
  // spec: CITY-RUNTIME-R001.3 -- the snapshot transport in use, reported in PerfSample
  let snapshotTransportKind: SnapshotTransportKind = options.snapshotTransport === 'transfer' ? 'transfer' : selectTransport()
  const mirror = createWorldMirror()
  let lastWorldMs = 0
  let firstWorld: (() => void) | null = null
  const worldWaiters: Array<(applied: WorldApplied) => void> = []
  let logWaiter: ((message: Extract<SimMessage, { type: 'log' }>) => void) | null = null
  const tickRing = new NumberRing(512)
  const applied: SourceEvent[] = []
  let roles = new Map<string, { result: RoleResult; classIri: string | null }>()
  let lastTick = 0
  const onWorld = (message: Extract<SimMessage, { type: 'world' }>): void => {
    lastWorldMs = performance.now()
    const result = mirror.apply(message, lastWorldMs)
    for (let t = lastTick; t < Math.min(result.tick, lastTick + 8); t++) tickRing.push(lastWorldMs)
    lastTick = result.tick
    if (message.applied.length > 0) {
      applied.push(...message.applied)
      if (applied.length > 64) applied.splice(0, applied.length - 64)
    }
    if (result.roadGraph && !result.full && renderer?.setRoads && world.roadGraph) renderer.setRoads(world.roadGraph)
    if (result.roadGraph && !result.full) ui?.refresh()
    firstWorld?.()
    firstWorld = null
    // The scene forms moved: a host that watches `state` sees each change, even while frames are slow.
    if (result.effects && !result.full) emitState()
    for (const waiter of worldWaiters.splice(0)) waiter(result)
  }
  // spec: CITY-RUNTIME-R003.2 -- the save context of the running city; the
  // demo save writes nothing through the source, so no source call happens
  // beside the save and the load.
  const saveContext = (): SaveContext => {
    const avatar = world.avatars[0]
    // The camera and its target ride the fidelity surface; the 2D schematic holds none.
    const cam = renderer?.fidelity?.camera
    const target = renderer?.fidelity?.controls.target
    return {
      mode: source.kind === 'arbora' ? 'live' : 'demo',
      seed,
      clockState: speed > 0 ? 'Running' : 'Paused',
      // AvatarEntry carries no height, vehicle or interior; the save stores what the presence system holds.
      avatar: avatar
        ? { mode: avatar.activity || 'Street', position: [avatar.position.x, 0, avatar.position.z], heading: avatar.heading, vehicleKind: null, interiorId: null }
        : { mode: 'Street', position: [0, 0, 0], heading: 0, vehicleKind: null, interiorId: null },
      camera: cam
        ? { mode: view, position: [cam.position.x, cam.position.y, cam.position.z], target: target ? [target.x, target.y, target.z] : [0, 0, 0] }
        : { mode: view, position: [0, 0, 0], target: [0, 0, 0] },
      mission: null,
    }
  }

  // spec: CITY-RUNTIME-R003.2 -- rebuild the worker state with the restored save.
  const restartWith = (save: CitySave): void => {
    if (disposed || !bootInit || save.demo === null) return
    sim?.send({ type: 'init', ...bootInit, startTimeS: save.clock.timeOfDayMin * 60, speed: save.clock.speed, state: save.demo.state })
    emitState()
  }

  // spec: CITY-RUNTIME-R003.2 -- `Export save` downloads the demo save.
  const downloadSave = (filename: string, json: string): void => {
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.style.display = 'none'
    shell.root.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  const onSimMessage = (message: SimMessage): void => {
    if (message.type === 'world') onWorld(message)
    else if (message.type === 'digest') {
      simDigests.push({ tick: message.tick, digest: message.digest })
      if (!record && simDigests.length > 60) simDigests.shift()
    } else if (message.type === 'state') {
      // spec: CITY-RUNTIME-R003.2 -- finish the save: build the CitySave and write the one demo slot.
      if (disposed) return
      try {
        const save = saveCity(deserializeSimState(message.json), saveContext())
        const json = JSON.stringify(save)
        if (saveExportPending) {
          saveExportPending = false
          downloadSave(`arbora-city-save-${message.tick}.json`, json)
        } else {
          writeDemoSave(json)
        }
      } catch {
        // A refused save (SAVE_TOO_LARGE, SAVE_STORAGE_FULL) leaves the running city unchanged.
      }
    } else if (message.type === 'snapshot') {
      engineNumbers = message.engine
      snapshotTransportKind = message.slot === undefined ? 'transfer' : 'shared'
      // spec: CITY-RUNTIME-R001.3 -- only the transfer transport hands the buffer back; the shared slots stay.
      if (message.slot === undefined) sim?.returnBuffer(message.buffer as ArrayBuffer)
    } else if (message.type === 'ready') engineRefusals = message.refusals
    else if (message.type === 'log') {
      logWaiter?.(message)
      logWaiter = null
    }
  }
  /** The next `world` message the worker posts. */
  const nextWorld = (): Promise<WorldApplied> => new Promise((resolve) => worldWaiters.push(resolve))
  // spec: CITY-PERF-R011.6 -- the rings the Debug section reads.
  const frameRing = new NumberRing(LAG_FRAMES)
  const lagRing = new NumberRing(LAG_FRAMES)

  const audio = createAudioEngine(() => (typeof AudioContext === 'undefined' ? null : new AudioContext()))
  const unsubscribeCues = bus.subscribe((e) => {
    eventCursor++
    audio.cue(e.type)
  })

  const snapshot = (): CitySnapshot => ({
    status: statusOf(),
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
    scenario: source.scenario ? { id: source.scenario.id, title: source.scenario.title } : null,
    // spec: CITY-PACKAGE-R011
    ...readContext(world.characters, world.buildings, bus.recent()),
    scenarioState: mirror.scenarioState,
    tick: mirror.tick,
    burningBuildingIds: burningBuildingIds((id) => Object.hasOwn(world.buildings, id)),
    forms: sceneEffects.forms,
    weather: mirror.weather,
    badge: source.kind === 'demo' ? 'DEMO' : null,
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
    renderer = init2D(holder, world, { onSelect, seed })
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
      nextR = init2D(holder, world, { onSelect, seed })
      kept3d = null
    } else {
      try {
        nextR = await init3D(holder, world, { onSelect, ...ctxLostOpts, seed })
      } catch {
        nextR = init2D(holder, world, { onSelect, seed })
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

  // spec: CITY-SOURCE-R009 -- the plan refs of the dispatched runs: the
  // confirm of a run executes it in the platform run loop, so it applies no
  // stored document.
  const runPlans = new Map<string, { goal: string }>()

  // spec: CITY-CONTROL-R001.4 -- the documents the layout writes preview:
  // the confirm applies the document the confirmed write carried.
  const layoutDocs = new Map<string, LayoutOverride>()

  // spec: CITY-CONTROL-R001.4 -- after a refused layout write the page shows the stored layout, so the next edit
  // starts from what is stored. A failed read keeps the old base, and the next save is refused as well.
  const showStoredLayout = async (): Promise<void> => {
    let doc: LayoutOverride
    try {
      doc = (await source.layout()) ?? emptyLayoutOverride()
    } catch {
      return
    }
    if (disposed) return
    // The next edit reads the mirror, which must not lag behind the base the source now holds.
    world.layoutDoc = doc
    sim?.send({ type: 'input', input: { type: 'layout', doc } })
    ui?.refresh()
  }

  // spec: CITY-PACKAGE-R012
  // One dialogue manager per mounted renderer serves the seam and `query`.
  let dialogueFor: CityRenderer | null = null
  let dialogueManager: ReturnType<typeof createNpcDialogueManager> | null = null
  const dialogue = (): ReturnType<typeof createNpcDialogueManager> | null => {
    if (!renderer || disposed) return null
    if (dialogueFor !== renderer) {
      dialogueFor = renderer
      dialogueManager = createNpcDialogueManager(renderer)
    }
    return dialogueManager
  }

  const actions: CityActions = {
    dispatch: () => {
      sim?.send({ type: 'input', input: { type: 'dispatch' } })
    },
    onboard: (id) => {
      sim?.send({ type: 'input', input: { type: 'onboard', connectorId: id } })
    },
    focus: (x, z) => renderer?.focus(x, z),
    overview: () => renderer?.overview(),
    setSelected: (hit) => {
      selection = hit
      renderer?.setSelected(hit)
    },
    speed: (v) => {
      if (!SPEEDS.includes(v as (typeof SPEEDS)[number])) return
      // The worker owns the clock; the scenario player pauses and resumes with it (CITY-SOURCE-R011.2).
      if (v !== speed) sim?.send({ type: 'speed', value: v })
      speed = v
      syncSpeedButtons()
    },
    setActivity: (mode) => {
      sim?.send({ type: 'input', input: { type: 'setActivity', mode } })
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
        // The worker replays the window over its own world and posts the whole of it back.
        const replaced = nextWorld()
        sim?.send({ type: 'scrub', actions: historyActions, durationGameS: Math.max(0, Math.round(offsetS)) })
        void replaced.then(() => {
          if (disposed) return
          renderer?.resync?.()
          if (renderer?.setRoads && world.roadGraph) renderer.setRoads(world.roadGraph)
          ui?.refresh()
        })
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
      const verdict = validateEdit(edit, world, world.roadGraph ?? derivedRoadGraph(seed), seed)
      if (!verdict.ok) return { ok: false, reason: verdict.reason }
      if (!source.capabilities.edits) return { ok: false, reason: 'unavailable' }
      try {
        const doc = nextDocument(world.layoutDoc, edit, world)
        // spec: CITY-CONTROL-R001.4 -- the layout write shares the one
        // machine: the controller previews it and the confirm dispatch
        // applies the stored document it carried.
        const request = await controller.request('edits', {}, { doc })
        if (disposed) return { ok: true }
        if (request.refusal !== undefined) {
          await showStoredLayout()
          return { ok: false, reason: refusalText(request.refusal) }
        }
        if (request.planRef === undefined) return { ok: false, reason: 'unavailable' }
        layoutDocs.set(request.planRef, doc)
        emit('confirm', { planRef: request.planRef, summary: request.summary ?? '' })
        return { ok: true }
      } catch {
        return { ok: false, reason: 'unavailable' }
      }
    },
    openDialogue: () => ui?.refresh(),
    sendDialogue: () => ui?.refresh(),
    closeDialogue: () => ui?.refresh(),
    // spec: CITY-PACKAGE-R012
    npcDialogue: (npcId, prompt) => {
      const manager = dialogue()
      return manager ? manager.requestDialogue(npcId, prompt) : Promise.reject(new Error('the city has not mounted its renderer yet'))
    },
    npcNearby: () => dialogue()?.getAvailableNpcs() ?? [],
  }

  // spec: CITY-CONTROL-R004.6
  const controlToggle = document.createElement('button')
  controlToggle.type = 'button'
  controlToggle.className = 'btn ghost city-control-toggle'
  const showOwner = (owner: InputOwner): void => {
    controlToggle.textContent = owner === 'agent' ? 'Agent has control: take control' : owner === 'human' ? 'You have control: hand back' : 'You have control'
    controlToggle.setAttribute('aria-pressed', String(owner !== 'agent'))
    controlToggle.dataset.owner = owner
  }
  const surface = createPlayerSurface(actions, {
    sandbox,
    nowMs: () => performance.now(),
    canEnter: (id) => (world.buildings[id]?.rooms.length ?? 0) > 0,
    view: () => ({ mode: view, cameraMode: world.cameraMode, speed }),
    selection: () => selection,
    resources: () => ({ ...world.stats }),
    *entities() {
      for (const c of world.characters) {
        if (c.visible) yield { key: c.id, kind: 'character' as const, x: c.pos.x, z: c.pos.z, state: AGENT_STATES.indexOf(c.state) }
      }
      for (const a of world.avatars) yield { key: a.avatarId, kind: 'presence' as const, x: a.position.x, z: a.position.z, state: 0 }
    },
    paused: () => speed === 0,
    stepSim: () => {
      sim?.send({ type: 'step' })
    },
    diagnostics: () => {
      const avgFps = renderer?.diagnostics?.().avgFps ?? 0
      return {
        frame: { lastMs: lastFrameMs, avgMs: avgFps > 0 ? 1000 / avgFps : 0 },
        terrainQueue: 0,
        assetQueue: pinsInFlight(),
        eventCursor,
      }
    },
    findFixture: (name) => {
      if (Object.hasOwn(world.buildings, name)) return { kind: 'building', id: name }
      return world.characters.some((c) => c.id === name) ? { kind: 'character', id: name } : null
    },
    markTrace: (label) => {
      performance.mark(`arbora-city:${label}`)
    },
    onOwnerChange: showOwner,
  })
  showOwner(surface.owner())
  controlToggle.addEventListener('click', () => {
    surface.toggleControl()
  })
  // The toggle stays in the control bar for the life of the mount.
  const controlBar = shell.root.querySelector('.city-controls') ?? shell.root
  controlBar.append(controlToggle)

  // spec: CITY-PERF-R011.6 -- the sample the Debug section shows and `getDebug` returns.
  function selectionMapping(): DebugSelection | null {
    if (!selection) return null
    const provenance = source.kind === 'arbora' ? 'live' : 'demo'
    if (selection.kind !== 'building') {
      return { id: selection.id, kind: selection.kind, classIri: null, roleKey: null, formId: null, catalogKey: null, provenance, driverStreams: [] }
    }
    const mapped = roles.get(selection.id)
    const role = mapped?.result.role ?? null
    const streams = new Set<string>()
    for (const event of applied) if (event.subject?.server === selection.id) streams.add(event.stream)
    return {
      id: selection.id,
      kind: 'building',
      classIri: mapped?.classIri ?? null,
      roleKey: role?.key ?? null,
      formId: role?.form ?? null,
      catalogKey: role ? `roles.${role.key}` : null,
      provenance,
      driverStreams: [...streams].sort(),
    }
  }
  // spec: CITY-PERF-R007 -- one function builds the sample the HUD and `getPerf()` both show.
  function perfSample(): PerfSample {
    return samplePerf({
      diagnostics: renderer?.diagnostics?.() ?? EMPTY_PERF,
      frameMs: frameRing.values(),
      view,
      engineRefusals: engineRefusals.map((r) => ({
        ...r,
        refuses: [...new Set((['ZoomIn', 'EnterVehicle', 'planTrip'] as const).map((a) => modeRefusal(a, [r])).filter((c) => c !== undefined))],
      })),
      buildings: Object.values(world.buildings),
      engine: engineNumbers,
      snapshotTransport: snapshotTransportKind,
    })
  }
  // spec: CITY-PACKAGE-R007.5 -- the Debug section's mods: the loaded mods in dependency order,
  // then the failures by id, and the row ids of the merged items table.
  function modsSample(): DebugMods {
    if (!modsResult) return { entries: [], items: [] }
    const entries: DebugMod[] = modsResult.loaded.map((m) => ({ id: m.id, status: 'Loaded', refusal: null }))
    const failures: DebugMod[] = []
    for (const [id, status] of Object.entries(modsResult.statuses)) {
      if (status.kind === 'Failed') failures.push({ id, status: 'Failed', refusal: status.code })
    }
    failures.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    return { entries: [...entries, ...failures], items: [...modsResult.tables.items.keys()] }
  }

  function debugSample(): DebugSample {
    const diag = renderer?.diagnostics?.() ?? EMPTY_PERF
    const lags = lagRing.values()
    return {
      frameP50Ms: percentile(frameRing.values(), 50),
      drawCalls: diag.drawCalls,
      triangles: diag.triangles,
      tickRate: tickRate(tickRing.values(), performance.now()),
      workerLag: { p50: percentile(lags, 50), p95: percentile(lags, 95) },
      eventLog: eventTail(applied),
      selection: selectionMapping(),
      mods: modsSample(),
    }
  }

  // spec: CITY-RUNTIME-R002.4 -- `Export report` downloads the bundle of this run.
  async function downloadReport(): Promise<void> {
    if (!sim) return
    const diag = renderer?.diagnostics?.() ?? EMPTY_PERF
    // The input log lives in the worker, which stamped every command at its own tick.
    const logged = new Promise<Extract<SimMessage, { type: 'log' }>>((resolve) => {
      logWaiter = resolve
    })
    sim.send({ type: 'exportLog' })
    const log = await logged
    if (disposed) return
    const tick = mirror.tick
    const { filename, bundle } = exportBugReport(
      {
        seed,
        mode: source.kind === 'arbora' ? 'live' : 'demo',
        backend: view === '3d' ? 'webgl' : '2d',
        tier: diag.tier,
        start: bootStart,
        inputLog: log.entries as InputLogEntry[],
        header: log.header ?? header,
        digests: simDigests,
        perf: { ...diag, view },
      },
      tick,
    )
    const url = URL.createObjectURL(new Blob([JSON.stringify(bundle)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.style.display = 'none'
    shell.root.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }
  const exportButton = document.createElement('button')
  exportButton.type = 'button'
  exportButton.className = 'btn ghost city-export-report'
  exportButton.textContent = 'Export report'
  exportButton.addEventListener('click', () => void downloadReport())
  controlBar.append(exportButton)
  const isTyping = (e: KeyboardEvent): boolean => {
    const target = e.target as HTMLElement | null
    return target !== null && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
  }
  const onControlKeyDown = (e: KeyboardEvent): void => {
    if (!e.repeat && !isTyping(e)) surface.humanKey(e.code, true)
  }
  const onControlKeyUp = (e: KeyboardEvent): void => {
    if (!isTyping(e)) surface.humanKey(e.code, false)
  }
  const onBlur = (): void => {
    surface.focusLost()
  }
  document.addEventListener('keydown', onControlKeyDown)
  document.addEventListener('keyup', onControlKeyUp)
  window.addEventListener('blur', onBlur)

  async function boot(): Promise<void> {
    // spec: CITY-ARCH-R016 -- the profile is picked once per session, here: the `phone-native` condition needs
    // the WebGPU adapter's answer, which is async, and the header and the worker init below are built in this boot.
    const webgpuAdapter = await probeWebgpuAdapter()
    const profile = selectProfile({
      coarsePointer: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches,
      shorterSideCssPx: typeof screen === 'undefined' ? 1080 : Math.min(screen.width, screen.height),
      maxTextureDimension2D: 8192,
      crossOriginIsolated: globalThis.crossOriginIsolated === true,
      webgpuAdapter,
      option: options.profile,
      search: typeof location === 'undefined' ? '' : location.search,
    })
    header = { profile: profile.name, crowdAgents: profile.upstream.crowdAgents }
    let fleet = FLEET_SNAPSHOT
    let layoutDoc: LayoutOverride | null = null
    try {
      fleet = await source.fleet()
      layoutDoc = await source.layout()
    } catch (err) {
      if (disposed) return
      setStatus('Fail')
      errorText = err instanceof Error ? err.message : String(err)
      shell.booting.textContent = `The city cannot read its source: ${errorText}`
      emitState()
      return
    }
    if (disposed) return
    setTimeSource(() => world.clock)
    setMode(source.kind === 'arbora' ? 'live' : 'simulated')
    labelSource(shell, source.kind)
    await verifyAssets()
    if (disposed) return
    // spec: CITY-PACKAGE-R007.4 -- the mount loads mods after the kit catalog loads and before the first frame.
    if (options.mods) {
      try {
        modsResult = loadMods(
          options.mods.reader,
          { dir: options.mods.dir, packageVersion: options.mods.packageVersion },
          { rows: options.mods.rows },
        )
      } catch (err) {
        if (disposed) return
        setStatus('Fail')
        errorText = err instanceof Error ? err.message : String(err)
        shell.booting.textContent = `The city cannot load its mods: ${errorText}`
        emitState()
        return
      }
      if (disposed) return
    }
    // spec: CITY-RUNTIME-R002.2 -- the worker boots the run from the seed, the fleet, the start time and the
    // layout, the same way `replay` boots; the start time of day is set before the first tick (CITY-PACKAGE-R004.3).
    const timeOfDayS = options.startTime ?? 9 * 3600
    bootStart = { timeOfDayS, speed, layout: layoutDoc }
    let entries: readonly ConnectorClassEntry[] = []
    try {
      const catalog = loadCatalog()
      entries = source.classes ? await source.classes() : []
      roles = new Map(entries.map((entry) => [entry.server, { result: roleFor(entry, catalog), classIri: entry.classes[0] ?? null }]))
    } catch {
      roles = new Map()
    }
    if (disposed) return
    if (typeof Worker === 'undefined') {
      setStatus('Fail')
      errorText = 'The city simulation runs in a worker and this page has none.'
      shell.booting.textContent = errorText
      emitState()
      return
    }
    const worldReady = new Promise<void>((resolve) => {
      firstWorld = resolve
    })
    // spec: CITY-RUNTIME-R003.2 -- the init options of this run; a restored save re-sends them with the state.
    bootInit = {
      seed,
      mode: source.kind === 'arbora' ? 'live' : 'demo',
      startTimeS: timeOfDayS,
      speed,
      record,
      phone: profile.name === 'phone',
      crowdAgents: header.crowdAgents,
      navTileBuildMs: profile.upstream.navTileBuildMs,
      kitBaseUrl: new URL(options.kitBaseUrl, typeof location === 'undefined' ? 'http://localhost/' : location.href).href,
      fleet,
      layout: layoutDoc,
      scenario: source.scenario ?? null,
      classes: entries,
      header,
      snapshotTransport: options.snapshotTransport,
    }
    sim = startSim(bootInit)
    sim.onMessage(onSimMessage)
    // The renderers draw the mirror, so they wait for the worker's first whole world.
    await worldReady
    if (disposed) return

    view = supportsWebGL() ? '3d' : '2d'
    if (view === '3d') {
      try {
        renderer = await init3D(holder, world, { onSelect, ...ctxLostOpts, seed })
      } catch {
        view = '2d'
        renderer = init2D(holder, world, { onSelect, seed })
      }
    } else {
      renderer = init2D(holder, world, { onSelect, seed })
    }
    if (disposed) {
      renderer.dispose()
      return
    }
    shell.booting.remove()
    shell.root.dataset.renderer = view
    setStatus('Ready')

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
    ui = initUI(world, renderer, surface.interfaceActions, els, { debug: debugSample, debugOpen: options.debugView ?? false, perf: perfSample, perfOpen: options.perfView ?? false, hudRoot: shell.root })
    syncSpeedButtons()
    syncViewButtons()
    observer = new ResizeObserver(() => {
      if (renderer) renderer.onResize(holder.clientWidth, holder.clientHeight)
    })
    observer.observe(holder)

    let last = performance.now()
    let audioClock = 0
    const frame = (now: number): void => {
      // The render step and the HUD see a clamped dt. The simulation is not fed here: the worker ticks at 20 Hz
      // whatever the frame rate is, and a slow frame only lowers the frame rate (CITY-RUNTIME-R001.1).
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      audioClock += dt
      if (audioClock >= 0.25) {
        audioClock = 0
        audio.update(renderer?.fidelity?.camera.position.y ?? AUDIO_OVERVIEW_HEIGHT, false)
      }
      // The render draws the mirror between the worker's last two worlds.
      mirror.interpolate(performance.now())
      // spec: CITY-ACCESS-R001.1 — the motion policy rides the weather call.
      renderer?.setWeather?.(mirror.weather, motion)
      renderer?.render(dt)
      frameRing.push(dt * 1000)
      if (lastWorldMs > 0) lagRing.push(performance.now() - lastWorldMs)
      ui?.tick(dt)
      const canEnter = selection?.kind === 'building' ? world.buildings[selection.id].rooms.length > 0 : false
      shell.enterButton.style.display = canEnter || world.cameraMode === 'enterable' ? '' : 'none'
      shell.enterButton.textContent = world.cameraMode === 'enterable' ? 'Exit' : 'Enter'
      lastFrameMs = dt * 1000
      // The control tick: 20 Hz while the game runs, at most 5 catch-up ticks a frame.
      if (speed > 0) {
        controlAccum += dt
        let ticks = 0
        while (controlAccum >= CONTROL_TICK_S && ticks < 5) {
          controlAccum -= CONTROL_TICK_S
          surface.step()
          ticks++
        }
        if (ticks === 5) controlAccum = Math.min(controlAccum, CONTROL_TICK_S)
      }
      if (now - lastStateEmit >= 1000) {
        lastStateEmit = now
        emitState()
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    shell.enterButton.addEventListener('click', () => {
      if (world.cameraMode === 'enterable') surface.dispatch({ type: 'exitInterior' })
      else surface.dispatch({ type: 'toggleFirstPerson' })
    })
    emitState()
    try {
      if (!window.sessionStorage.getItem('arbora-city.tour')) ui.startTour()
    } catch {
      ui.startTour()
    }
  }
  void boot()

  const handle: CityHandle = {
    dispatch(action) {
      if (disposed) return
      // spec: CITY-PERF-R013.3 — one activity event per player action; the
      // capture reads the action's type only, never its payload fields.
      capturePlayerAction(action, surface.tick() * TICK_MS)
      if (action.type === 'confirm') {
        // spec: CITY-CONTROL-R001.4 -- the confirm dispatch shares the one
        // machine: it confirms the held request by its plan reference. A
        // confirmed run executes in the platform run loop and the city shows
        // it only when its first event arrives, so no stored document
        // applies; a confirmed layout write applies the document it carried.
        const held = controller.machine.current
        if (held !== null && held.planRef === action.planRef && controller.machine.state === 'AwaitingConfirm') {
          const isRun = runPlans.has(action.planRef)
          const doc = layoutDocs.get(action.planRef)
          runPlans.delete(action.planRef)
          layoutDocs.delete(action.planRef)
          void controller
            .confirm(held.id)
            .then(
              (request) => {
                if (disposed || isRun || doc === undefined) return
                if (request.refusal !== undefined) return void showStoredLayout()
                sim?.send({ type: 'input', input: { type: 'layout', doc } })
                ui?.refresh()
              },
              () => undefined,
            )
        }
        return
      }
      // spec: CITY-RUNTIME-R002.4
      if (action.type === 'exportBugReport') {
        void downloadReport()
        return
      }
      // spec: CITY-PACKAGE-R004.3
      if (action.type === 'setClock') {
        if (action.action === 'pause') {
          if (speed > 0) resumeSpeed = speed
          actions.speed(0)
        } else if (action.action === 'resume') {
          actions.speed(resumeSpeed)
        } else if (action.speed !== undefined) {
          actions.speed(action.speed)
          if (action.speed > 0) resumeSpeed = action.speed
        }
        emitState()
        return
      }
      // spec: CITY-RUNTIME-R003.2 -- the demo save writes nothing through the source.
      if (action.type === 'save') {
        saveExportPending = false
        sim?.send({ type: 'saveRequest' })
        return
      }
      if (action.type === 'exportSave') {
        saveExportPending = true
        sim?.send({ type: 'saveRequest' })
        return
      }
      if (action.type === 'load') {
        const json = readDemoSave()
        if (json === null) return
        // A mismatched digest refuses SAVE_DIGEST_MISMATCH before the running city is touched.
        restartWith(loadDemoSave(json))
        return
      }
      if (action.type === 'importSave') {
        restartWith(loadDemoSave(action.json))
        return
      }
      // spec: CITY-SOURCE-R009 -- dispatch starts a real run: the source
      // plans it and the runtime confirms it. In demo the action runs the
      // demo work generator, whose work the demo source labels `demo`.
      // spec: CITY-CONTROL-R001.4 -- dispatch shares the one machine: the
      // controller previews the run and the confirm dispatch runs it.
      if (action.type === 'dispatchTask') {
        if (source.kind === 'demo') {
          sim?.send({ type: 'input', input: { type: 'dispatch' } })
          return
        }
        void controller.request('dispatch', { goal: action.goal }).then(
          (request) => {
            if (disposed) return
            // The activity feed says in words why no run starts.
            if (request.refusal !== undefined) bus.emit(makeEvent('task.queued', {}, refusalText(request.refusal)))
            if (request.planRef !== undefined) {
              runPlans.set(request.planRef, { goal: action.goal })
              emit('confirm', { planRef: request.planRef, summary: request.summary ?? '' })
            }
          },
          () => undefined,
        )
        return
      }
      // spec: CITY-AVATAR-R010.4 — the cinematic dispatch routes to the machine.
      if (action.type === 'playCinematic') {
        cinematic.transition('Play', action.path)
        return
      }
      surface.dispatch(action)
      emitState()
    },
    observe: () => surface.observe(),
    command(cmd) {
      if (disposed) return { requestId: '', appliedTick: surface.tick(), rejection: { code: 'UNKNOWN_ACTION', message: 'The city is closed.' } }
      const result = surface.command(cmd)
      emitState()
      return result
    },
    inputBatch: (samples) => surface.inputBatch(samples),
    acquireInput: () => surface.acquireInput(),
    releaseInput: () => surface.releaseInput(),
    describeActions: () => surface.describeActions(),
    debug: (name, args) => surface.debug(name, args),
    commandLog: () => surface.commandLog(),
    replay(log) {
      if (disposed) return 0
      const applied = surface.replay(log)
      emitState()
      return applied
    },
    getState: snapshot,
    query: (q: CityQuery) => answerQuery(dialogue() as QueryManager | null, q),
    getPerf: perfSample,
    getDebug: debugSample,
    getMods: () => modsResult,
    // spec: CITY-SOURCE-R010.5 -- the runtime exposes the control capability
    // to the controller: the handle carries the one controller.
    control() {
      return controller
    },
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
      document.removeEventListener('keydown', onControlKeyDown)
      document.removeEventListener('keyup', onControlKeyUp)
      window.removeEventListener('blur', onBlur)
      sim?.dispose()
      sim = null
      surface.disconnect()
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

  // spec: CITY-SOURCE-R010.5 -- the runtime exposes the control capability to
  // the controller: one controller is built over the source and the handle,
  // and the host's control capability decides whether control is on.
  const controller = createController(source, { control: source.capabilities.control, handle })
  return handle
}
