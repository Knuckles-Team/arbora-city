/**
 * @file citySource.ts
 * @description The data seam of the engine (CITY-PACKAGE-R001.4). The engine
 * reads the city only through a `CitySource` that the host injects; it holds
 * no network code. A source is `arbora` when an Arbora read produced its
 * data and `demo` when the bundled generators did.
 */
import type { FleetServer } from '../engine/core/ecosystem'
import type { SourceEvent } from '../engine/core/effects'
import type { LayoutOverride } from '../engine/core/layoutEdit'
import type { ConnectorClassEntry } from '../engine/mapping/roles'

/** The outcome of one write: a preview that awaits a confirm, or the stored value. */
export type WriteOutcome =
  | { status: 'preview'; planRef: string; summary: string }
  | { status: 'done'; value: unknown }

/** What the host's source can do beyond reading. */
export interface SourceCapabilities {
  heartbeat: boolean
  edits: boolean
  dispatch: boolean
}

/** What the runtime drives of a scenario player: the tick in, the fired entries out. */
export interface SourceScenarioPlayer {
  state(): string
  pause(): void
  resume(): void
  advance(tick: number): SourceEvent[]
}

/** The part of the source contract the mount API reads today. */
export interface CitySource {
  readonly kind: 'arbora' | 'demo'
  readonly capabilities: SourceCapabilities
  /** The scenario a demo source plays, when it plays one (CITY-PACKAGE-R004.3). */
  readonly scenario?: { readonly id: string; readonly title: string } | null
  /** The scenario player a demo source drives on the simulation tick (CITY-SOURCE-R011.2); a transport source has none. */
  readonly player?: SourceScenarioPlayer | null
  /** The `fleet.city.classes` entries the roles derive from, when the source reads them. */
  classes?(): Promise<readonly ConnectorClassEntry[]>
  /** The connector fleet the city is built from. */
  fleet(): Promise<FleetServer[]>
  /** The stored layout override document, or null when none is stored. */
  layout(): Promise<LayoutOverride | null>
  /** Persist one layout document; a preview waits for `confirm`. */
  saveEdits(doc: LayoutOverride): Promise<WriteOutcome>
  /** Execute a previewed write. */
  confirm(planRef: string): Promise<WriteOutcome>
  /** Release the source's resources. */
  close(): void
}
