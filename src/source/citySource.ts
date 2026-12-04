// spec: CITY-SOURCE-R001.1
/**
 * @file citySource.ts
 * @description The data seam of the engine (CITY-PACKAGE-R001.4). The engine
 * reads the city only through a `CitySource` that the host injects; it holds
 * no network code. A source is `arbora` when an Arbora read produced its data
 * and `demo` when the bundled generators did.
 *
 * The contract is fixed here (CITY-SOURCE-R001.1): one interface carrying every
 * city read and write, with one zod schema per payload later landed by
 * CITY-SOURCE-R001.2, the closed operation list by CITY-SOURCE-R001.3, and the
 * Arbora and demo implementations by the `source/` rows. The engine depends on
 * this module and nothing else for data.
 *
 * Shapes:
 * - `FleetSnapshot` is the list of fleet servers the source reports.
 * - `ConnectorClassSet` is the `fleet.city.classes` entries the roles derive from.
 * - `CityLayout` is the stored layout override document, or null when none is stored.
 * - `CellRange` is an inclusive rectangular range of cells in world units.
 * - `CityChunk` is one streamed chunk of cells with the objects it holds.
 * - `MachineSnapshot`, `WorkSnapshot` and `RunView` are the machine, work and run
 *   reads the host may serve; the demo and the Arbora source refuse them until
 *   the rows that own them land.
 * - `StreamCursors` carries one cursor per stream (the `events` `after_seq` and the
 *   `activity` opaque cursor); `EventBatch` carries one ordered batch of source
 *   events and the next cursors.
 * - `PresenceSnapshot` is the live presence read; `HeartbeatReceipt` is the
 *   accept/refuse outcome of a heartbeat.
 * - `EditLayerPut` is the layout override document the edit layer accepts.
 * - `AskAnswer` is the answer of one free-form question.
 */
import type { FleetServer } from '../engine/core/ecosystem'
import type { SourceEvent } from '../engine/core/effects'
import type { LayoutOverride } from '../engine/core/layoutEdit'
import type { ConnectorClassEntry } from '../engine/mapping/roles'
import type { AvatarHeartbeat } from '../engine/core/types'

/** What the host's source can do beyond reading. */
export interface SourceCapabilities {
  heartbeat: boolean
  edits: boolean
  dispatch: boolean
}

/** The outcome of one write: a preview that awaits a confirm, or the stored value. */
export type WriteOutcome =
  | { status: 'preview'; planRef: string; summary: string }
  | { status: 'done'; value: unknown }

/** The fleet snapshot the source reports: the servers it knows. */
export type FleetSnapshot = FleetServer[]

/** The connector class set the roles derive from. */
export type ConnectorClassSet = readonly ConnectorClassEntry[]

/** The stored layout override document, or null when none is stored. */
export type CityLayout = LayoutOverride | null

/** An inclusive rectangular range of cells in world units. */
export interface CellRange {
  x0: number
  z0: number
  x1: number
  z1: number
}

/** One streamed chunk of cells with the objects it holds. */
export interface CityChunk {
  range: CellRange
  /** The number of cells the chunk spans (inclusive). */
  cells: number
  /** The number of objects the chunk holds. */
  objects: number
}

/** One machine entry of the machine read. */
export interface MachineEntry {
  id: string
  name: string
  /** A free-form status label the source reports; the engine shows it as-is. */
  status: string
}

/** The machine read: the machines the source knows. */
export interface MachineSnapshot {
  machines: readonly MachineEntry[]
}

/** One work item entry of the work read. */
export interface WorkItem {
  id: string
  kind: string
  status: string
}

/** The work read: the work items the source knows. */
export interface WorkSnapshot {
  workItems: readonly WorkItem[]
}

/** One run's view: its id and the state the source reports. */
export interface RunView {
  runId: string
  state: string
}

/** The cursors of the streams a source reads. */
export interface StreamCursors {
  /** The `events` stream cursor: the last seen `after_seq`, or null. */
  events: number | null
  /** The `activity` stream cursor: an opaque string, or null. */
  activity: string | null
}

/** One batch of source events and the next cursors. */
export interface EventBatch {
  events: readonly SourceEvent[]
  nextCursors: StreamCursors
}

/** One presence entity as the snapshot reports it. */
export interface PresenceEntry {
  id: string
  kind: string
  position: { x: number; z: number }
  heading: number
  activity: string
  /** Expiry of the entry, in milliseconds since the epoch. */
  expiresAt: number
  /** True when this entry is the caller's own human entity. */
  self: boolean
}

/** The presence read: the entities the source reports. */
export interface PresenceSnapshot {
  entities: readonly PresenceEntry[]
}

/** The accept/refuse outcome of a heartbeat. */
export interface HeartbeatReceipt {
  accepted: boolean
  /** The revision the heartbeat landed on, when the source reports one. */
  revision?: number
}

/** What the edit layer accepts: the layout document the source stores. */
export type EditLayerPut = LayoutOverride

/** The answer of one free-form question. */
export interface AskAnswer {
  answer: string
}

export type { AvatarHeartbeat } from '../engine/core/types'

/** What the runtime drives of a scenario player: the tick in, the fired entries out. */
export interface SourceScenarioPlayer {
  state(): string
  pause(): void
  resume(): void
  advance(tick: number): SourceEvent[]
}

/**
 * The city data seam (CITY-SOURCE-R001.1). The engine reads the city only
 * through a source; a source is `arbora` when an Arbora read produced its
 * data and `demo` when the bundled generators did.
 */
export interface CitySource {
  readonly kind: 'arbora' | 'demo'
  readonly capabilities: SourceCapabilities
  /** The scenario a demo source plays, when it plays one (CITY-PACKAGE-R004.3). */
  readonly scenario?: { readonly id: string; readonly title: string } | null
  /** The scenario player a demo source drives on the simulation tick (CITY-SOURCE-R011.2); a transport source has none. */
  readonly player?: SourceScenarioPlayer | null
  /** The fleet snapshot the source reports. */
  fleet(): Promise<FleetSnapshot>
  /** The connector class set the roles derive from. */
  classes(): Promise<ConnectorClassSet>
  /** The stored layout override document, or null when none is stored. */
  layout(): Promise<CityLayout>
  /** One streamed chunk of cells. */
  chunk(range: CellRange): Promise<CityChunk>
  /** The machine read. */
  machines(): Promise<MachineSnapshot>
  /** The work read. */
  work(): Promise<WorkSnapshot>
  /** The run view of one run id. */
  run(runId: string): Promise<RunView>
  /** One ordered batch of source events and the next cursors. */
  events(cursors: StreamCursors): Promise<EventBatch>
  /** The presence read. */
  presence(): Promise<PresenceSnapshot>
  /** The heartbeat the caller publishes. */
  heartbeat(h: AvatarHeartbeat): Promise<HeartbeatReceipt>
  /** Persist one layout document; a preview waits for `confirm`. */
  saveEdits(e: EditLayerPut): Promise<WriteOutcome>
  /** Plan one run; a preview waits for `confirm`. */
  planRun(goal: string): Promise<WriteOutcome>
  /** Execute a previewed write. */
  confirm(planRef: string): Promise<WriteOutcome>
  /** Answer one free-form question. */
  ask(question: string): Promise<AskAnswer>
  /** Release the source's resources. */
  close(): void
}
