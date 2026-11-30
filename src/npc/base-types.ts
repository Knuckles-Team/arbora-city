// NPC-BASE-R001

/** Unique identifier for an NPC entity */
export type NpcId = string;

/** A valid NPC display name */
export type NpcName = string;

/** 3D position vector */
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/** Tile coordinates on the game map */
export interface TilePos {
  x: number;
  y: number;
}

/** Direction facing in degrees (0-360) */
export type FacingAngle = number;

/** Movement speed in game units per second */
export type Speed = number;

/** Faction identifier */
export type FactionId = string;

/** Reputation value (negative to positive) */
export type ReputationValue = number;

/** Emotional state of an NPC */
export type EmotionalState = 'calm' | 'alert' | 'fear' | 'anger' | 'happiness' | 'sadness' | 'surprise';

/** NPC alertness level (0-100) */
export type AlertnessLevel = number;

/** Whether the NPC is currently aware of threats */
export type AlertStatus = 'peaceful' | 'concerned' | 'watchful' | 'danger';

/** Current task identifier */
export type TaskId = string;

/** Task state */
export type TaskState = 'idle' | 'active' | 'completed' | 'failed' | 'paused';

/** Inventory item for NPCs */
export interface NpcInventoryItem {
  itemId: string;
  quantity: number;
  equipSlot: string | null;
  equipped: boolean;
}

/** An NPC slot identifier */
export type NpcSlot = 'head' | 'torso' | 'legs' | 'hands' | 'feet' | 'weapon' | 'backpack' | 'misc';

/** Memory entry — something an NPC has observed or learned */
export interface MemoryEntry {
  id: string;
  timestamp: number;
  type: 'observation' | 'interaction' | 'event' | 'location';
  description: string;
  relatedNpcId: NpcId | null;
  relatedTile: TilePos | null;
  emotionalWeight: number;
  decayRate: number;
}

/** Time bucket for schedules (0-23) */
export type HourOfDay = number;

/** A time range (start and end hour, 0-23) */
export interface TimeRange {
  startHour: HourOfDay;
  endHour: HourOfDay;
}

/** Schedule entry: what an NPC does during a time range */
export interface ScheduleEntry {
  id: string;
  timeRange: TimeRange;
  activity: string;
  locationX: number;
  locationY: number;
  repeat: boolean;
}

/** A named task that an NPC can perform */
export interface TaskDefinition {
  id: TaskId;
  name: string;
  description: string;
  taskType: TaskType;
  priority: number;
  requiresInventory: boolean;
  durationSeconds: number;
  cooldownSeconds: number;
  requiredAlertness: AlertnessLevel;
}

/** A running instance of a task on an NPC */
export interface TaskInstance {
  taskDef: TaskDefinition;
  state: TaskState;
  startTime: number;
  endTime: number;
  progress: number;
  result?: string;
}

/** Type of task an NPC can perform */
export type TaskType =
  | 'patrol'
  | 'guard'
  | 'shop'
  | 'rest'
  | 'work'
  | 'socialize'
  | 'combat'
  | 'flee'
  | 'escort'
  | 'follow'
  | 'idle';

/** Spawn type for an NPC */
export type SpawnType = 'static' | 'patrol' | 'patrol_random' | 'guard' | 'shopkeeper' | 'wanderer' | 'escort';

/** A spawn configuration for an NPC */
export interface SpawnConfig {
  spawnType: SpawnType;
  tile: TilePos;
  facingAngle: FacingAngle;
  minCount: number;
  maxCount: number;
  respawns: boolean;
  respawnDelayMs: number;
  patrolPath?: TilePos[];
}

/** Visibility range in tiles */
export type VisibilityRange = number;

/** Detection mode for NPC vision */
export type DetectionMode = 'cone' | 'circle' | 'raycast';

/** A visibility result for raycasting */
export interface VisibilityResult {
  visible: boolean;
  distance: number;
  angle: number;
  lineOfSightBlocked: boolean;
}

/** Dialogue line that an NPC can say */
export interface DialogueLine {
  id: string;
  speaker: NpcId;
  text: string;
  emotion?: EmotionalState;
  volume?: number;
  audioCategory?: 'voice' | 'gossip' | 'combat' | 'radio';
  delayMs: number;
  choices?: DialogueChoice[];
}

/** A dialogue choice offered to the listener */
export interface DialogueChoice {
  id: string;
  text: string;
  nextDialogueId: string | null;
  effect?: DialogueEffect;
}

/** An effect that happens when a dialogue choice is selected */
export interface DialogueEffect {
  reputationChange: number;
  emotionChange: EmotionalState | null;
  taskTrigger: TaskType | null;
}

/** Combat alert severity level */
export type AlertSeverity = 'minor' | 'major' | 'critical';

/** An alert broadcast event */
export interface AlertEvent {
  id: string;
  severity: AlertSeverity;
  originNpcId: NpcId;
  description: string;
  originTile: TilePos;
  broadcastRadius: number;
  timestamp: number;
  acknowledged: boolean;
}

/** Help call request */
export interface HelpCall {
  id: string;
  requesterId: NpcId;
  originTile: TilePos;
  reason: string;
  severity: number;
  timestamp: number;
  responders: NpcId[];
  resolved: boolean;
}

/** Emotion expression that affects appearance */
export interface EmotionExpression {
  state: EmotionalState;
  intensity: number; // 0-1
  durationMs: number;
  lastChanged: number;
  transitions: EmotionalState[];
}

/** Faction relationship between two factions */
export interface FactionRelation {
  factionA: FactionId;
  factionB: FactionId;
  relationScore: number;
  lastUpdate: number;
  status: 'hostile' | 'neutral' | 'friendly' | 'ally';
}

/** Reputation of one NPC toward another */
export interface ReputationRecord {
  subjectId: NpcId;
  targetId: NpcId;
  score: number;
  lastUpdated: number;
  reasons: string[];
}

/** Routine step — a unit of a repeating routine */
export interface RoutineStep {
  id: string;
  action: string;
  durationSeconds: number;
  tile?: TilePos;
  nextStepId?: string;
}

/** A repeating routine composed of steps */
export interface Routine {
  id: string;
  name: string;
  steps: RoutineStep[];
  startIndex: number;
  currentStepId: string;
  active: boolean;
}

/** Shopping item that an NPC may purchase */
export interface ShopItem {
  itemId: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  maxStock: number;
}

/** Shopping session state */
export interface ShoppingSession {
  sessionId: string;
  npcId: NpcId;
  items: ShopItem[];
  budget: number;
  currentStep: number;
  state: 'browsing' | 'selecting' | 'purchasing' | 'complete' | 'aborted';
  startTime: number;
}

/** Sleep state for an NPC */
export interface SleepState {
  sleeping: boolean;
  tiredness: number; // 0-100
  lastSleepTime: number;
  sleepDurationMs: number;
  locationX: number;
  locationY: number;
}

/** A patrol route for an NPC */
export interface PatrolRoute {
  id: string;
  name: string;
  waypoints: TilePos[];
  speed: Speed;
  loop: boolean;
  currentWaypointIndex: number;
  completedCycles: number;
}

/** Alertness state tracking what an NPC notices */
export interface AlertnessState {
  level: AlertnessLevel;
  status: AlertStatus;
  lastThreatSeen: number;
  lastHearthSound: number;
  noiseSensitivity: number;
  investigationActive: boolean;
  investigationTarget: NpcId | null;
}

/** Core NPC state shared across all systems */
export interface NpcState {
  id: NpcId;
  name: NpcName;
  position: TilePos;
  facingAngle: FacingAngle;
  factionId: FactionId;
  alive: boolean;
  createdAt: number;
  lastUpdated: number;
  spawnConfig: SpawnConfig;
  patrolRoute?: PatrolRoute;
  task: TaskInstance | null;
  routine: Routine | null;
  alertness: AlertnessState;
  sleep: SleepState;
  emotions: EmotionExpression;
  inventory: NpcInventoryItem[];
  reputation: Map<NpcId, ReputationRecord>;
  memories: MemoryEntry[];
  schedule: ScheduleEntry[];
  shoppingSession: ShoppingSession | null;
}

/** Result of a visibility check */
export interface VisibilityCheck {
  visible: boolean;
  distance: number;
  angle: number;
  blocked: boolean;
}

/** Error type for NPC system operations */
export interface NpcError {
  code: string;
  message: string;
  context: Record<string, unknown>;
}

/** Structured error response */
export interface NpcResult<T> {
  success: boolean;
  data?: T;
  error?: NpcError;
}
