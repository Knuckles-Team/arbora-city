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
import type { Scenario } from './scenario'

/** What the host's source can do beyond reading. */
export interface SourceCapabilities {
  heartbeat: boolean
  edits: boolean
  dispatch: boolean
  /** `true` when the host declares a signed-in user; false for the demo source (CITY-SOURCE-R010.1). */
  control: boolean
  /**
   * `true` only when all six planet edit methods work (CITY-SOURCE-R014.1);
   * a source without it keeps edits in the local save only.
   */
  planetEdits: boolean
}

/** The outcome of one write: a preview that awaits a confirm, or the stored value. */
export type WriteOutcome =
  | { status: 'preview'; planRef: string; summary: string; expiresAt?: number }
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

// spec: CITY-SOURCE-R014.1
/** The reference of one shared planet: the world, the body and the terrain recipe version. */
export interface PlanetRef {
  worldId: string
  bodyId: string
  recipeVersion: string
}

/** The world edit policy (`open`, `claims` or `locked`), CITY-PLANET-R019.9. */
export interface PlanetEditPolicy {
  mode: 'open' | 'claims' | 'locked'
  /** The role that holds the `terraform` right. */
  terraform: string
  freeBuild: boolean
  playerFire: boolean
}

/** The open grant of one session (ARBORA-FLEET-R160.4). */
export interface PlanetGrant {
  grantId: string
  /** Expiry of the grant, in milliseconds since the epoch. */
  endsAt: number
}

/** The policy read: the edit policy and the rights of the caller (ARBORA-FLEET-R160.1). */
export interface PlanetPolicyRead {
  worldRevision: number
  policy: PlanetEditPolicy
  freeBuild: boolean
  playerFire: boolean
  /** The bodies the world holds. */
  bodies: readonly string[]
  recipeVersion: string
  /** The rights of the caller; `terraform` is one of them (CITY-PLANET-R019.9). */
  rights: readonly string[]
  /** The open grant that covers the caller, when one does. */
  grant?: PlanetGrant | null
}

/** The operation names of the edit log (CITY-PLANET-R019.5, table "Edit entry"). */
export type PlanetEditOp = 'dig' | 'tunnel' | 'fill' | 'deposit' | 'flatten' | 'grade' | 'crater' | 'smooth' | 'paint'

/**
 * One entry of the planet edit log (CITY-PLANET-R019.5, table "Edit entry").
 * On the wire each name is snake case; the city side carries camel case.
 */
export interface PlanetEditEntry {
  /** The place in the one order of the log; an integer from 1. */
  seq: number
  /** The id the client gave the edit; at most 36 characters. */
  clientId: string
  /** The schema of the entry; always `edit`. */
  kind: 'edit'
  /** The operation. */
  op: PlanetEditOp
  /** The parameters of the operation; positions and sizes are integers in millimetres. */
  params: Record<string, unknown>
  /** The two corner bricks; each a 32-lowercase-hexadecimal brick key. */
  bounds: readonly [string, string]
  /** The brick level of the edit; an integer from 0 to 39. */
  editLevel: number
  /** The opaque player id; at most 64 characters. */
  actor: string
  /** The time of the edit in simulation ticks. */
  tick: number
  /** The grant of the session; at most 64 characters. Arbora adds it. */
  grantId?: string
  /** The approval of a brush above 32 m; at most 64 characters. */
  approvalId?: string
}

/** One ordered page of the edit log (ARBORA-FLEET-R160.2). */
export interface PlanetEditRead {
  entries: readonly PlanetEditEntry[]
  /** The cursor the next read continues after. */
  nextAfterSeq: number
  /** The last sequence the log holds. */
  endSeq: number
  worldRevision: number
}

/** The append the writer sends behind the sequence it last read. */
export interface PlanetEditAppend {
  expectedSeq: number
  /** From 1 to 256 entries (ARBORA-FLEET-R160.2). */
  entries: readonly PlanetEditEntry[]
}

/** The append receipt: the last stored sequence. */
export interface PlanetEditAppendReceipt {
  lastSeq: number
}

/** One snapshot record of one brick (ARBORA-FLEET-R160.3). */
export interface PlanetSnapshotRecord {
  /** A 32-lowercase-hexadecimal brick key. */
  brickKey: string
  /** The last sequence the snapshot covers. */
  lastSeq: number
  /** The digest of the snapshot bytes. */
  digest: string
  /** The snapshot bytes as base64. */
  bytesB64: string
}

/** The snapshot read: the records of the brick keys (ARBORA-FLEET-R160.3). */
export interface PlanetSnapshotRead {
  records: readonly PlanetSnapshotRecord[]
  /** The cursor the next page continues after, when the source holds one. */
  nextCursor?: string
  worldRevision: number
}

/** The snapshot write receipt: what was stored and what was kept. */
export interface PlanetSnapshotPutReceipt {
  stored: number
  kept: number
}

/** The trim receipt: the entries moved out of the log into its history. */
export interface PlanetEditTrimReceipt {
  trimmed: number
}

/** The actions one grant of a session allows (CITY-SOURCE-R014.3). */
export type PlanetGrantAction = 'append' | 'snapshotWrite' | 'trim'

/**
 * The terms the owner previews for one grant (CITY-SOURCE-R014.3). The
 * largest brush is at most 32 m, the rate at most 10 edits per second for
 * one player, and the end at most 30 days away.
 */
export interface PlanetGrantTerms {
  /** The session server or the player alone; an opaque id, never a name. */
  writer: string
  actions: readonly PlanetGrantAction[]
  /** The largest brush the grant covers, in metres. */
  maxBrushM: number
  /** The edit rate of one player, in edits per second. */
  editsPerS: number
  /** The end of the grant, in milliseconds since the epoch. */
  endsAt: number
}

/**
 * The grant preview: the six facts the owner confirms — the world, the
 * writer, the allowed actions, the largest brush, the edit rate and the end
 * (CITY-SOURCE-R014.3). The confirm carries the plan reference.
 */
export interface PlanetGrantPreview {
  worldId: string
  writer: string
  actions: readonly PlanetGrantAction[]
  maxBrushM: number
  editsPerS: number
  endsAt: number
  /** The plan reference its confirm carries. */
  planRef: string
}

/** The end receipt of one grant (CITY-SOURCE-R014.3). */
export interface PlanetGrantEndReceipt {
  /** The state of the grant after the end. */
  state: string
  /** The moment the grant ended, in milliseconds since the epoch. */
  endedAt: number
}

// spec: CITY-SOURCE-R014.7
/**
 * The new shared world the owner creates (ARBORA-FLEET-R160.6). Arbora owns
 * the values of `visibility` and every wire field; the city side carries
 * the names of CITY-PLANET-R019.5 and the policy of CITY-PLANET-R019.9.
 */
export interface PlanetWorldCreate {
  worldId: string
  policy: PlanetEditPolicy
  /** The visibility of the world; Arbora owns its values. */
  visibility: string
  /** The bodies the world holds. */
  bodies: readonly string[]
  recipeVersion: string
  /** The members the world admits; opaque ids, never names. */
  members: readonly string[]
  freeBuild?: boolean
  playerFire?: boolean
}

/**
 * One of the five world changes — the tagged union of ARBORA-FLEET-R160.6.
 * Every form carries the world revision the player saw; another revision
 * refuses `WORLD_CHANGED` and the client reads the policy again. The delete
 * form carries the typed id of the world: the person types it before a
 * delete, it must be the id of the ref, and it never rides the wire.
 */
export type PlanetWorldChange =
  | { change: 'policy'; expectedRevision: number; policy?: PlanetEditPolicy; visibility?: string; freeBuild?: boolean; playerFire?: boolean; members?: readonly string[] }
  | { change: 'recipe'; expectedRevision: number; recipeVersion: string }
  | { change: 'restore'; expectedRevision: number; bodyId: string; toSeq: number }
  | { change: 'reset'; expectedRevision: number }
  | { change: 'delete'; expectedRevision: number; typedWorldId: string }

/** The receipt of the confirmed world create (ARBORA-FLEET-R160.6). */
export interface PlanetWorldCreateReceipt {
  worldId: string
}

/** The receipt of the confirmed world change (ARBORA-FLEET-R160.6). */
export interface PlanetWorldChangeReceipt {
  /** The tag of the change that ran. */
  change: 'policy' | 'recipe' | 'restore' | 'reset' | 'delete'
  /** The count of entries that leave the view. */
  hiddenEntries: number
}

/** The approval of one brush above 32 m (ARBORA-FLEET-R160.5). */
export interface PlanetBrushApproval {
  /** The id the approved entry carries; it works once. */
  approvalId: string
  /** The expiry, in milliseconds since the epoch; the approval ends after 10 minutes. */
  expiresAt: number
}

export type { AvatarHeartbeat } from '../engine/core/types'

/** One tool the host lists for one server. */
export interface ToolItem {
  name: string
  description: string
  /** The input schema as a JSON object; the source does not evaluate it. */
  inputSchema: Record<string, unknown>
  schemaFingerprint: string
  server: string
}
export type ToolList = readonly ToolItem[]

/** The state an approval item is in. */
export type ApprovalState = 'pending' | 'decided' | 'expired'

/** One approval of the gate. */
export interface ApprovalItem {
  id: string
  /** The operation the item gates, e.g. `fleet.call`. */
  op: string
  planDigest: string
  proposer: string
  gateClass: string
  state: ApprovalState
  /** Expiry of the item, in milliseconds since the epoch; null when it never expires. */
  expiresAt: number | null
  /** The preview text the gate shows. */
  preview: string
  /** The fleet.call target when the item's operation is `fleet.call`. */
  server?: string
}
export type ApprovalList = readonly ApprovalItem[]

/** Filters an `approvals()` read by state. */
export interface ApprovalFilter {
  state?: ApprovalState
}

/** The decision a control method writes for an approval. */
export interface ApprovalDecision {
  decision: 'granted' | 'denied'
  planDigest: string
  reason: string
}

/** One proposal of the evolution list. */
export interface ProposalItem {
  id: string
  state: string
  digest: string
}
export type ProposalList = readonly ProposalItem[]

/** The decision a control method writes for a proposal. */
export interface ProposalDecision {
  decision: 'approve' | 'veto'
  proposalDigest: string
  reason: string
}

/**
 * The city data seam (CITY-SOURCE-R001.1). The engine reads the city only
 * through a source; a source is `arbora` when an Arbora read produced its
 * data and `demo` when the bundled generators did.
 */
export interface CitySource {
  readonly kind: 'arbora' | 'demo'
  readonly capabilities: SourceCapabilities
  /** The scenario a demo source plays, when it plays one (CITY-SOURCE-R011.2); the simulation worker plays it. A transport source has none. */
  readonly scenario?: Scenario | null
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
  /** The tools the host lists for one server. */
  tools(server: string): Promise<ToolList>
  /** A controlled tool call: a preview waits for `confirm`. */
  callTool(server: string, tool: string, args: Record<string, unknown>): Promise<WriteOutcome>
  /** The approvals in one state, or all of them. */
  approvals(filter?: ApprovalFilter): Promise<ApprovalList>
  /** One approval by id. */
  approval(id: string): Promise<ApprovalItem>
  /** Decide one approval; a preview waits for `confirm`. */
  decideApproval(id: string, decision: ApprovalDecision): Promise<WriteOutcome>
  /** The evolution proposals. */
  proposals(): Promise<ProposalList>
  /** Decide one proposal; a preview waits for `confirm`. */
  decideProposal(id: string, decision: ProposalDecision): Promise<WriteOutcome>
  // spec: CITY-SOURCE-R014.1 -- the six planet edit methods. The capability
  // `planetEdits` is true only when all six work; a source without it keeps
  // edits in the local save only, and a call without the capability rejects
  // with `PLANET_EDITS_UNSUPPORTED`.
  /** The edit policy and the rights of the caller for one shared planet. */
  planetPolicy(ref: PlanetRef): Promise<PlanetPolicyRead>
  /** The edit log after a sequence, in order, with the next cursor. */
  planetEdits(ref: PlanetRef, afterSeq: number, limit: number): Promise<PlanetEditRead>
  /** Append entries behind an expected sequence; returns the last stored sequence. */
  appendPlanetEdits(ref: PlanetRef, put: PlanetEditAppend): Promise<PlanetEditAppendReceipt>
  /** The snapshot records of the brick keys. */
  planetSnapshots(ref: PlanetRef, keys: readonly string[]): Promise<PlanetSnapshotRead>
  /** Store snapshot records. */
  putPlanetSnapshots(ref: PlanetRef, records: readonly PlanetSnapshotRecord[]): Promise<PlanetSnapshotPutReceipt>
  /** Move folded entries out of the log into its history. */
  trimPlanetEdits(ref: PlanetRef, seqs: readonly number[]): Promise<PlanetEditTrimReceipt>
  // spec: CITY-SOURCE-R014.3 -- the owner actions the grant rides on. The
  // grant opens through the preview and the confirm of CITY-SOURCE-R008;
  // the end needs no preview, because it only takes a right away.
  /** Previews one grant of one world; its confirm opens it. */
  openPlanetGrant(ref: PlanetRef, terms: PlanetGrantTerms): Promise<PlanetGrantPreview>
  /** Ends one grant at once and without a preview. */
  endPlanetGrant(ref: PlanetRef, grantId: string): Promise<PlanetGrantEndReceipt>
  // spec: CITY-SOURCE-R014.7 -- the owner actions and the large brushes.
  // Each world change and each large brush has its own preview and its own
  // confirm, whatever grant is open; the grant never covers them.
  /** Previews a new shared world; its confirm creates it. */
  createPlanetWorld(world: PlanetWorldCreate): Promise<WriteOutcome>
  /** Previews one of the five world changes; its confirm runs it. */
  changePlanetWorld(ref: PlanetRef, change: PlanetWorldChange): Promise<WriteOutcome>
  /** Previews the approval of one brush above 32 m; its confirm grants it. */
  approvePlanetBrush(ref: PlanetRef, entry: PlanetEditEntry): Promise<WriteOutcome>
  /** Release the source's resources. */
  close(): void
}

/** The six planet edit method names, in the order the interface carries them. */
const PLANET_EDIT_METHODS = [
  'planetPolicy',
  'planetEdits',
  'appendPlanetEdits',
  'planetSnapshots',
  'putPlanetSnapshots',
  'trimPlanetEdits',
] as const satisfies readonly (keyof CitySource)[]

/**
 * The `planetEdits` capability of one candidate source (CITY-SOURCE-R014.1):
 * true only when the source reports the capability and carries all six planet
 * edit methods. A source with five methods reports it false.
 */
export function planetEditsSupported(source: unknown): boolean {
  if (source === null || typeof source !== 'object') return false
  const candidate = source as { capabilities?: SourceCapabilities } & Partial<Record<(typeof PLANET_EDIT_METHODS)[number], unknown>>
  if (candidate.capabilities?.planetEdits !== true) return false
  return PLANET_EDIT_METHODS.every((name) => typeof candidate[name] === 'function')
}
