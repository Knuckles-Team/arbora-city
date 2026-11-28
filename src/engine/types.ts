// Core type definitions for Arbora City

// ---- Character ----------------------------------------------------------------

export type CharacterKind = 'ai' | 'human';
export type CharacterState = 'idle' | 'tasked' | 'traveling' | 'working' | 'committing' | 'committing' | 'sleeping' | 'awaiting' | 'patrolling';

export interface CharacterDef {
  kind: CharacterKind;
  rider: string;
  name: string;
  hue: number;
  role?: string;
  isOperator?: boolean;
}

export interface Character extends CharacterDef {
  id: string;
  state: CharacterState;
  mood: string;
  context: number;           // 0-100, context usage
  visible: boolean;
  task: Task | null;
  path: [number, number][];
  pathPos: number;
  walkPhase: number;
  facing: number;
  home: { x: number; z: number };
  homeDoor: { x: number; z: number };
  arriveHook: (() => void) | null;
  wanderTimer: number;
  workTimer: number;
  callDuration: number;
  callsLeft: number;
  retryWait: number;
  waitTimer: number;
  roomIndex: number;
  roomTimer: number;
  events: EventRecord[];
  pos: { x: number; z: number };
  commitPhase?: string;       // 'compacting' | 'committing'
}

// ---- Building ----------------------------------------------------------------

export type BuildingCategory = 'core' | 'connector';

export interface BuildingDef {
  id: string;
  name: string;
  kind?: string;
  archetype?: string;
  color: number;
  role?: string;
  blurb?: string;
  tools?: string[];
  rooms?: string[];
  x: number;
  z: number;
  w: number;
  d: number;
  live?: boolean;
  repo?: string;
}

export interface Building extends BuildingDef {
  category: BuildingCategory;
  online: boolean;
  visits: number;
  fresh: number;          // real seconds of freshness bonus
  flash: number;           // incident flash 0..1
  door: { x: number; z: number } | null;
}

// ---- Task ----------------------------------------------------------------

export type TaskState = 'queued' | 'pending_approval' | 'active' | 'done' | 'failed';

export interface Task {
  id: string;
  agentId: string;
  buildingId: string;
  tool: string;
  approvalRequired: boolean;
  state: TaskState;
  calls: number;
}

// ---- Plot ----------------------------------------------------------------

export interface PlotDef {
  x: number;
  z: number;
}

export interface Plot extends PlotDef {
  buildingId: string | null;
  construction: Construction | null;
}

export interface Construction {
  connectorId: string;
  progress: number;          // 0..1
  lastMilestone: number;
}

// ---- Event ----------------------------------------------------------------

export interface EventRecord {
  type: string;
  character?: string;
  building?: string;
  task?: string;
  detail?: string;
  ts?: number;
  refs?: Record<string, string>;
}

// ---- World state -------------------------------------------------------------

export interface CityWorld {
  day: number;
  clock: number;             // in-game seconds since midnight (0-86400)
  timeScale: number;         // in-game seconds per real second at 1x (144)
  characters: Character[];
  buildings: { [id: string]: Building };
  plots: Plot[];
  tasks: Task[];
  stats: {
    knowledge: number;
    toolCalls: number;
    tasksDone: number;
    incidents: number;
    approvals: number;
    dispatches: number;
  };
  firstVisit: { buildingId: string; age: number } | null;
}

// ---- Render interface --------------------------------------------------------

export interface RendererRef {
  render(dt: number): void;
  focus(x: number, z: number): void;
  overview(): void;
  setSelected(hit: { kind: string; id: string } | null): void;
  say(characterId: string, text: string): void;
  onResize(w: number, h: number): void;
  dispose(): void;
}

// ---- Actions -----------------------------------------------------------------

export interface CityActions {
  dispatch(): void;
  onboard(connectorId: string): void;
  focus(x: number, z: number): void;
  overview(): void;
  setSelected(hit: { kind: string; id: string } | null): void;
  speed(v: number): void;
}

// ---- Source interface --------------------------------------------------------

export type SourceKind = 'arbora' | 'demo' | 'live' | 'closed';
export type ConnectionState = 'Connecting' | 'Live' | 'Degraded' | 'Demo' | 'Closed';

export interface SourceCapabilities {
  events: boolean;
  presence: boolean;
  control: boolean;
}

export interface CitySource {
  kind: SourceKind;
  capabilities: SourceCapabilities;
  close(): void;
  // Events
  events(cursors: SourceCursors): Promise<SourceEvent[]>;
  // Presence
  presence(): Promise<PresenceData>;
  // Control
  saveEdits(edits: CityEdit[]): Promise<void>;
  planRun(goal: string): Promise<void>;
  heartbeat(presence: PresenceData): Promise<void>;
  // State
  state(): Promise<CityStateSummary>;
  // Heartbeat for live city reload
  acceptHeartbeat(hb: { avatar: { x: number; z: number; heading: number } }): Promise<void>;
}

export interface SourceCursors {
  afterSeq: number | null;
  activity: string | null;
}

export interface SourceEvent {
  id: string;
  type: string;
  clock: number;
  refs?: Record<string, string>;
  detail?: string;
}

export interface PresenceData {
  avatar: { x: number; z: number; heading: number };
  state: CharacterState;
  task?: string;
}

export interface CityEdit {
  type: string;
  params: Record<string, unknown>;
}

export interface CityStateSummary {
  clock: number;
  day: number;
  characters: number;
  buildings: number;
  tasks: number;
}
