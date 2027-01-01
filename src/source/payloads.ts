/**
 * @file payloads.ts
 * @description The payload types of the city source that name no module of the engine.
 */

/** One connector as the fleet read reports it. */
export interface FleetServer {
  /** Fleet server name, e.g. "sql-mcp". */
  server: string
  /** Served tool count (0 for registered-unpublished packs). */
  toolCount: number
  /** Representative served tool names (≤12); [] when none are served. */
  tools: string[]
  /** Pack status as reported by the fleet catalog. */
  packStatus: 'served' | 'registered_unpublished'
}

/**
 * One heartbeat the authenticated visitor publishes to the city-state.
 * The city consumes it to update the avatar's position, heading and zone.
 */
export interface AvatarHeartbeat {
  /** Unique id of the avatar (the authenticated visitor's session id). */
  avatarId: string
  /** World-space position the avatar occupies. */
  position: { x: number; z: number }
  /** Heading in radians (same convention as sim character facing). */
  heading: number
  /** Free-text activity label (idle, walking, observing, etc.). */
  activity: string
  /** Timestamp the heartbeat was generated at (ms epoch). */
  timestamp: number
  /** The district zone the avatar is in; the renderer uses it for proximity. */
  zone: string
  /** The building id when inside, the vehicle id when in a vehicle (CITY-SOURCE-R007.1). */
  targetRef?: string
}

/** One applied stream entry, as the source hands it to the engine. */
export interface SourceEvent {
  seq: number
  /** Milliseconds of simulation time since the run started. */
  at: number
  /** The simulation tick the entry applied at. */
  tick: number
  stream: string
  /** The `events.list` kind, or the stream name for the other streams. */
  kind: string
  state: string | null
  /** The connector the role subject resolved to, when the entry names one. */
  subject: { role: string; server: string } | null
  /** Attribute keys and values; the debug view shows keys only. */
  attrs: Readonly<Record<string, unknown>>
  provenance: 'demo' | 'live'
}

/** One building override: the plot it sits on and its quarter-turn rotation. */
export interface BuildingMove {
  buildingId: string
  plot: number
  rotation: 0 | 90 | 180 | 270
}

/** One road override: a drawn segment (endpoints) or a removed one. */
export interface RoadOverride {
  kind: 'add' | 'remove'
  segmentId: string
  from?: string
  to?: string
}

/** One district style override: the domain's archetype. */
export interface DistrictStyle {
  domain: string
  archetype: 'gateway' | 'datahall' | 'workshop' | 'storehouse' | 'studio' | 'docks'
}

/**
 * The stored layout override document (R032): final state, not deltas —
 * every viewer applies the same document to the same derived placement and
 * gets the same city.
 */
export interface LayoutOverride {
  version: 1
  moves: BuildingMove[]
  roads: RoadOverride[]
  styles: DistrictStyle[]
  /**
   * Medulla KV stores styles as a record (domain → archetype),
   * which is the effective world state after applying DistrictStyle[].
   * Read-only for the layout doc; the array form is the edit form.
   */
  stylesMap?: Record<string, string>
  /** Monotonically increasing revision number (Medulla-backed, R021). */
  revision?: number
  /** Arbitrary metadata (Medulla KV store uses this for world-level data). */
  buildings?: { id: string; x: number; z: number; rot: number; plot: number; door?: { x: number; z: number } }[]
  seed?: string
  captured_at?: string
  roads_extended?: { id: string; from: string; to: string; x1?: number; z1?: number; x2?: number; z2?: number }[]
}
