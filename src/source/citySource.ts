/**
 * @file citySource.ts
 * @description The data seam of the engine (CITY-PACKAGE-R001.4). The engine
 * reads the city only through a `CitySource` that the host injects; it holds
 * no network code. A source is `arbora` when an Arbora read produced its
 * data and `demo` when the bundled generators did.
 */
import type { FleetServer } from '../engine/core/ecosystem'
import type { LayoutOverride } from '../engine/core/layoutEdit'
import type { ConnectorClassEntry } from '../engine/mapping/roles'
import type { Scenario } from './scenario'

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

/** The part of the source contract the mount API reads today. */
export interface CitySource {
  readonly kind: 'arbora' | 'demo'
  readonly capabilities: SourceCapabilities
  /**
   * The scenario a demo source plays, when it plays one (CITY-PACKAGE-R004.3). The runtime hands the document to the
   * simulation worker, which plays it on the simulation tick (CITY-SOURCE-R011.2); a transport source has none.
   */
  readonly scenario?: Scenario | null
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
