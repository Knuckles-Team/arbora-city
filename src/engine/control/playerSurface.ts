/**
 * @file playerSurface.ts
 * @description One command surface for the interface, replay and the host
 * (CITY-CONTROL-R004.6). Built over the same `CityActions` the interface
 * uses: the interface's controls, `CityHandle.dispatch` and
 * `CityHandle.command` all apply through `applyAction` here. The surface
 * logs each applied action and each change of the held input with its
 * control tick, and `replay(log)` applies the logged actions again.
 */
// spec: CITY-CONTROL-R004.6
import { applyAction, type CityAction } from '../core/actions'
import type { CityActions, SelectionHit } from '../core/types'
import { createSnapshotBuffer, readSnapshot, writeSnapshot, type SnapshotEntity, type SnapshotSource } from '../runtime/snapshot'
import { runDebug, type DebugResult, type Diagnostics } from './debugCommands'
import { describeActions, type ActionDescriptor } from './descriptors'
import {
  avatarInputPath,
  createInputDriver,
  type HeldInput,
  type InputBatchResult,
  type InputOwner,
  type InputPath,
  type Pose,
} from './inputBatch'
import { ENTITY_KINDS, observe, snapshotId, type EntityKind, type Observation, type ObservationView } from './observe'
import { createPlayerCommands, rejection, type PlayerCommandResult, type Rejection } from './playerCommands'

export type ApplicableAction = Exclude<CityAction, { type: 'confirm' | 'setClock' | 'exportBugReport' | 'save' | 'load' | 'exportSave' | 'importSave' | 'dispatchTask' | 'playCinematic' }>

/** One tick-stamped entry of the surface's log. */
export type LogEntry = { tick: number; kind: 'action'; payload: ApplicableAction } | { tick: number; kind: 'input'; payload: HeldInput }

/** One entity the runtime hands to the snapshot writer. */
export interface SurfaceEntity {
  key: string
  kind: EntityKind
  x: number
  z: number
  state: number
}

export interface PlayerSurfaceDebugTools {
  /** True while the speed is 0. */
  paused(): boolean
  /** Advance the simulation by one substep. */
  stepSim(): void
  diagnostics(): Omit<Diagnostics, 'tick'>
  /** The building or character a fixture name selects, or null. */
  findFixture(name: string): SelectionHit | null
  markTrace(label: string): void
}

export interface PlayerSurfaceDeps {
  sandbox: boolean
  nowMs(): number
  /** The person's input path; the avatar of `src/engine/avatar.ts` by default. */
  path?: InputPath
  /** True while the combat play mode is on. */
  combat?(): boolean
  /** Whether the viewer may read an entity; every entity until a read capability exists. */
  readable?(key: string): boolean
  canEnter(buildingId: string): boolean
  view(): Omit<ObservationView, 'avatar'>
  selection(): SelectionHit | null
  resources(): Record<string, number>
  objectives?(): string[]
  /** The moving entities of the world, besides the player's avatar. */
  entities(): Iterable<SurfaceEntity>
  /** What the debug commands act on; a production build passes none. */
  debugTools?: PlayerSurfaceDebugTools
  onOwnerChange?(owner: InputOwner): void
}

export interface PlayerSurface {
  /** The current control tick. */
  tick(): number
  /** One control tick of the input loop. */
  step(): void
  /** Apply one action from the interface or the host. */
  dispatch(action: ApplicableAction): void
  /** The `CityActions` the interface binds: each void method applies through the surface. */
  readonly interfaceActions: CityActions
  observe(): Observation
  command(cmd: unknown): PlayerCommandResult
  inputBatch(samples: unknown): Promise<InputBatchResult>
  acquireInput(): Rejection | null
  releaseInput(): void
  toggleControl(): InputOwner
  owner(): InputOwner
  humanKey(code: string, down: boolean): boolean
  focusLost(): void
  disconnect(): void
  describeActions(): readonly ActionDescriptor[]
  debug(name: string, args?: unknown): DebugResult
  commandLog(): readonly LogEntry[]
  /** Apply the logged actions again, in order. */
  replay(log: readonly LogEntry[]): number
}

/** The 64-bit FNV-1a digest, as 16 hex digits, of a log with ticks taken from `originTick`. */
export function logDigest(log: readonly LogEntry[], originTick = 0): string {
  const text = JSON.stringify(log.map((e) => [e.tick - originTick, e.kind, e.payload]))
  let h = 0xcbf29ce484222325n
  for (let i = 0; i < text.length; i++) {
    h ^= BigInt(text.charCodeAt(i))
    h = (h * 0x100000001b3n) & 0xffffffffffffffffn
  }
  return h.toString(16).padStart(16, '0')
}

const PLAYER_KEY = 'player'

/** Build the one surface of a runtime over the interface's `CityActions`. */
export function createPlayerSurface(actions: CityActions, deps: PlayerSurfaceDeps): PlayerSurface {
  let tick = 0
  const log: LogEntry[] = []
  const path = deps.path ?? avatarInputPath()
  const readable = deps.readable ?? (() => true)
  const pose: Pose = { tick: 0, x: 0, z: 0, heading: 0, velocity: 0 }
  const snapshot = readSnapshot(createSnapshotBuffer())
  const keys = new Map<number, string>()
  const source: SnapshotSource = { tick: 0, simTimeMs: 0, focus: { x: 0, y: 0, z: 0 }, entities: [], entitiesCulled: 0 }

  const record = (action: ApplicableAction): void => {
    log.push({ tick, kind: 'action', payload: action })
  }
  const apply = (action: ApplicableAction): void => {
    applyAction(actions, action)
    record(action)
  }

  const commands = createPlayerCommands({
    actions,
    tick: () => tick,
    nowMs: deps.nowMs,
    inputOwnedByHuman: () => driver.owner() === 'human',
    canEnter: deps.canEnter,
    onApplied: record,
  })

  const verbs = (): { name: string; family: string; constraints: string }[] =>
    describeActions().map(({ name, family, constraints }) => ({ name, family, constraints }))

  const observeNow = (): Observation => {
    path.pose(pose)
    const entities: SnapshotEntity[] = []
    const add = (key: string, kind: EntityKind, x: number, z: number, state: number): void => {
      const id = snapshotId(key)
      keys.set(id, key)
      entities.push({ id, x, y: 0, z, qx: 0, qy: 0, qz: 0, qw: 1, kind: ENTITY_KINDS.indexOf(kind), state, flags: 0 })
    }
    add(PLAYER_KEY, 'player', pose.x, pose.z, 0)
    for (const e of deps.entities()) add(e.key, e.kind, e.x, e.z, e.state)
    source.tick = tick
    source.simTimeMs = tick * 50
    source.focus.x = pose.x
    source.focus.z = pose.z
    source.entities = entities
    writeSnapshot(source, snapshot)
    return observe({
      tick,
      snapshot,
      keys,
      origin: source.focus,
      readable,
      view: { ...deps.view(), avatar: { x: round(pose.x), z: round(pose.z), heading: round(pose.heading) } },
      selection: deps.selection(),
      resources: deps.resources(),
      objectives: deps.objectives?.() ?? [],
      actions: verbs(),
    })
  }

  const driver = createInputDriver({
    path,
    tick: () => tick,
    combat: deps.combat ?? (() => false),
    observe: observeNow,
    onInputChange: (at, held) => {
      log.push({ tick: at, kind: 'input', payload: { ...held } })
    },
    onOwnerChange: deps.onOwnerChange,
  })

  const step = (): void => {
    tick++
    driver.step()
  }

  const interfaceActions: CityActions = {
    ...actions,
    dispatch: () => apply({ type: 'dispatch' }),
    onboard: (connectorId) => apply({ type: 'onboard', connectorId }),
    focus: (x, z) => apply({ type: 'focus', x, z }),
    overview: () => apply({ type: 'overview' }),
    setSelected: (hit) => apply({ type: 'setSelected', hit }),
    speed: (value) => apply({ type: 'speed', value }),
    setActivity: (mode) => apply({ type: 'setActivity', mode }),
    setView: (v) => apply({ type: 'setView', view: v }),
    scrub: (offsetS) => apply({ type: 'scrub', offsetS }),
    setAudio: (on) => apply({ type: 'setAudio', on }),
    enterBuilding: (buildingId) => apply({ type: 'enterBuilding', buildingId }),
    exitInterior: () => apply({ type: 'exitInterior' }),
    startTour: () => apply({ type: 'startTour' }),
    toggleFirstPerson: () => apply({ type: 'toggleFirstPerson' }),
    openDialogue: (npcId) => apply({ type: 'openDialogue', npcId }),
    sendDialogue: (npcId, message) => apply({ type: 'sendDialogue', npcId, message }),
    closeDialogue: () => apply({ type: 'closeDialogue' }),
  }

  function debugRunner(tools: PlayerSurfaceDebugTools): PlayerSurface['debug'] {
    return (name, args) =>
      runDebug(
        {
          sandbox: deps.sandbox,
          diagnostics: () => ({ ...tools.diagnostics(), tick }),
          selectFixture: (fixture) => {
            const hit = tools.findFixture(fixture)
            if (hit) apply({ type: 'setSelected', hit })
            return hit !== null
          },
          markTrace: (label) => tools.markTrace(label),
          paused: () => tools.paused(),
          stepPaused: () => {
            step()
            tools.stepSim()
          },
          tick: () => tick,
        },
        name,
        args,
      )
  }

  return {
    tick: () => tick,
    step,
    dispatch: apply,
    interfaceActions,
    observe: observeNow,
    command: (cmd) => commands.applyPlayerCommand(cmd),
    inputBatch: (samples) => driver.applyInputBatch(samples),
    acquireInput: () => driver.acquireInput(),
    releaseInput: () => driver.releaseInput(),
    toggleControl: () => driver.toggleControl(),
    owner: () => driver.owner(),
    humanKey: (code, down) => driver.humanKey(code, down),
    focusLost: () => driver.focusLost(),
    disconnect: () => driver.disconnect(),
    describeActions,
    // spec: CITY-CONTROL-R004.4 -- the debug commands exist in a development build only.
    debug:
      import.meta.env?.DEV === true && deps.debugTools !== undefined
        ? debugRunner(deps.debugTools)
        : () => ({ ok: false, rejection: rejection('NOT_IN_THIS_BUILD') }),
    commandLog: () => log,
    replay(entries) {
      let applied = 0
      for (const entry of [...entries]) {
        if (entry.kind !== 'action') continue
        apply(entry.payload)
        applied++
      }
      return applied
    },
  }
}

const round = (v: number): number => Math.round(v * 1000) / 1000
