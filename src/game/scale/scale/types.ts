// spec: GAME-SCALE-ARCHITECTURE-R001
// spec: GAME-SCALE-ARCHITECTURE-R002
// spec: GAME-SCALE-ARCHITECTURE-R003
// spec: GAME-SCALE-ARCHITECTURE-R004
// spec: GAME-SCALE-ARCHITECTURE-R005
// spec: GAME-SCALE-ARCHITECTURE-R006
// spec: GAME-SCALE-ARCHITECTURE-R007
// spec: GAME-SCALE-ARCHITECTURE-R008
// spec: GAME-SCALE-ARCHITECTURE-R009
// spec: GAME-SCALE-ARCHITECTURE-R010
// spec: GAME-SCALE-ARCHITECTURE-R011
// spec: GAME-SCALE-ARCHITECTURE-R012
// spec: GAME-SCALE-AI-PLAYERS-R001
// spec: GAME-SCALE-AI-PLAYERS-R002
// spec: GAME-SCALE-AI-PLAYERS-R003
// spec: GAME-SCALE-AI-PLAYERS-R004
// spec: GAME-SCALE-AI-PLAYERS-R005
// spec: GAME-SCALE-AI-PLAYERS-R006
// spec: GAME-SCALE-AI-PLAYERS-R007
// spec: GAME-SCALE-AI-PLAYERS-R008
// spec: GAME-SCALE-AI-PLAYERS-R009
// spec: GAME-SCALE-AI-PLAYERS-R010
// spec: GAME-SCALE-AI-PLAYERS-R011
// spec: GAME-SCALE-AI-PLAYERS-R012
// spec: GAME-SCALE-AI-PLAYERS-R013
// spec: GAME-SCALE-AI-PLAYERS-R014
// spec: GAME-SCALE-AI-PLAYERS-R015
// spec: GAME-SCALE-HUMAN-PLAYERS-R001
// spec: GAME-SCALE-HUMAN-PLAYERS-R002
// spec: GAME-SCALE-HUMAN-PLAYERS-R003
// spec: GAME-SCALE-HUMAN-PLAYERS-R004
// spec: GAME-SCALE-HUMAN-PLAYERS-R005
// spec: GAME-SCALE-HUMAN-PLAYERS-R006
// spec: GAME-SCALE-HUMAN-PLAYERS-R007
// spec: GAME-SCALE-HUMAN-PLAYERS-R008
// spec: GAME-SCALE-HUMAN-PLAYERS-R009
// spec: GAME-SCALE-HUMAN-PLAYERS-R010
// spec: GAME-SCALE-HUMAN-PLAYERS-R011
// spec: GAME-SCALE-HUMAN-PLAYERS-R012
// spec: GAME-SCALE-BUS-R001
// spec: GAME-SCALE-BUS-R002
// spec: GAME-SCALE-BUS-R003
// spec: GAME-SCALE-BUS-R004
// spec: GAME-SCALE-BUS-R005
// spec: GAME-SCALE-BUS-R006
// spec: GAME-SCALE-BUS-R007
// spec: GAME-SCALE-BUS-R008
// spec: GAME-SCALE-BUS-R009
// spec: GAME-SCALE-BUS-R010
// spec: GAME-SCALE-MONITORING-R001
// spec: GAME-SCALE-MONITORING-R002
// spec: GAME-SCALE-MONITORING-R003
// spec: GAME-SCALE-MONITORING-R004
// spec: GAME-SCALE-MONITORING-R005
// spec: GAME-SCALE-MONITORING-R006
// spec: GAME-SCALE-MONITORING-R007
// spec: GAME-SCALE-MONITORING-R008
// spec: GAME-SCALE-MONITORING-R009
// spec: GAME-SCALE-MONITORING-R010

// --- Shard / Mesh Types ---

export type ShardId = string;
export type ServerId = string;
export type PlayerId = string;
export type AiPlayerId = string;
export type MessageId = string;
export type Topic = string;
export type MetricName = string;

export const ShardStatus = {
  ACTIVE: 'ACTIVE',
  DRAINING: 'DRAINING',
  OFFLINE: 'OFFLINE',
  HEALTHY: 'HEALTHY',
} as const;
export type ShardStatus = (typeof ShardStatus)[keyof typeof ShardStatus];

export const PlayerStatus = {
  CONNECTED: 'CONNECTED',
  DISCONNECTED: 'DISCONNECTED',
  BANNED: 'BANNED',
  KICKED: 'KICKED',
  DEAD: 'DEAD',
} as const;
export type PlayerStatus = (typeof PlayerStatus)[keyof typeof PlayerStatus];

export const AlertSeverity = {
  INFO: 'INFO',
  WARNING: 'WARNING',
  CRITICAL: 'CRITICAL',
} as const;
export type AlertSeverity = (typeof AlertSeverity)[keyof typeof AlertSeverity];

// --- Mesh Types ---

export interface ServerNode {
  id: ServerId;
  shardId: ShardId;
  status: ShardStatus;
  address: string;
  capacity: number;
  playerCount: number;
  aiPlayerCount: number;
  addedAt: number;
  lastHeartbeat: number;
}

export interface MeshConfig {
  maxShards: number;
  maxPlayersPerShard: number;
  maxAiPlayersPerShard: number;
  maxServerNodes: number;
  shardCount: number;
}

// --- Shard Types ---

export interface ShardRegion {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface Shard {
  id: ShardId;
  region: ShardRegion;
  serverId: ServerId;
  status: ShardStatus;
  humanPlayerIds: PlayerId[];
  aiPlayerIds: AiPlayerId[];
  npcIds: string[];
}

// --- Player Types ---

export interface PlayerPosition {
  x: number;
  y: number;
  z: number;
}

export interface HumanPlayerState {
  playerId: PlayerId;
  shardId: ShardId;
  position: PlayerPosition;
  status: PlayerStatus;
  inventory: PlayerInventory;
  stats: PlayerStats;
  connectedAt: number;
}

export interface PlayerInventory {
  items: PlayerItem[];
  maxSlots: number;
}

export interface PlayerItem {
  id: string;
  name: string;
  quantity: number;
  durability: number;
}

export interface PlayerStats {
  kills: number;
  deaths: number;
  score: number;
  playTimeSeconds: number;
}

// --- AI Player Types ---

export const AiRole = {
  CIVILIAN: 'CIVILIAN',
  POLICE: 'POLICE',
  MISSION: 'MISSION',
  SOCIAL: 'SOCIAL',
} as const;
export type AiRole = (typeof AiRole)[keyof typeof AiRole];

export const AiAction = {
  MOVE: 'MOVE',
  COMBAT: 'COMBAT',
  DRIVE: 'DRIVE',
  FLY: 'FLY',
  INTERACT: 'INTERACT',
  MISSION: 'MISSION',
  SOCIAL: 'SOCIAL',
  IDLE: 'IDLE',
} as const;
export type AiAction = (typeof AiAction)[keyof typeof AiAction];

export const AiVehicleType = {
  NONE: 'NONE',
  CAR: 'CAR',
  BOAT: 'BOAT',
  HELICOPTER: 'HELICOPTER',
} as const;
export type AiVehicleType = (typeof AiVehicleType)[keyof typeof AiVehicleType];

export interface AiBehaviorProfile {
  aggression: number;
  intelligence: number;
  role: AiRole;
  preferredVehicle: AiVehicleType;
  socialLevel: number;
  missionAffinity: number;
}

export interface AiPlayerState {
  aiPlayerId: AiPlayerId;
  shardId: ShardId;
  position: PlayerPosition;
  role: AiRole;
  status: PlayerStatus;
  profile: AiBehaviorProfile;
  currentAction: AiAction;
  targetId: string | null;
  vehicleType: AiVehicleType;
  alive: boolean;
  spawnedAt: number;
  respawnTimer: number;
}

// --- NPC Types ---

export interface NpcState {
  id: string;
  shardId: ShardId;
  position: PlayerPosition;
  isAlive: boolean;
  lastSeenAt: number;
}

// --- Message Bus Types ---

export interface BusMessage {
  id: MessageId;
  topic: Topic;
  shardId: ShardId;
  sourceServerId: ServerId;
  payload: unknown;
  timestamp: number;
  sequenceNumber: number;
  acknowledged: boolean;
  persisted: boolean;
}

export interface TopicSubscription {
  topic: Topic;
  serverId: ServerId;
  handler: (message: BusMessage) => void;
  subId: string;
}

// --- Monitoring Types ---

export interface CpuMetrics {
  serverId: ServerId;
  usagePercent: number;
  loadAverage1m: number;
  loadAverage5m: number;
  loadAverage15m: number;
  collectedAt: number;
}

export interface MemoryMetrics {
  serverId: ServerId;
  usedBytes: number;
  totalBytes: number;
  usedPercent: number;
  heapUsedBytes: number;
  heapTotalBytes: number;
  collectedAt: number;
}

export interface NetworkMetrics {
  serverId: ServerId;
  bytesSent: number;
  bytesReceived: number;
  packetsDropped: number;
  activeConnections: number;
  collectedAt: number;
}

export interface PlayerCountMetrics {
  serverId: ServerId;
  humanPlayers: number;
  aiPlayers: number;
  npcs: number;
  collectedAt: number;
}

export interface BusMetrics {
  serverId: ServerId;
  messagesPublished: number;
  messagesReceived: number;
  messagesPending: number;
  topicsActive: number;
  collectedAt: number;
}

export interface ServerHealth {
  serverId: ServerId;
  shardId: ShardId;
  status: 'HEALTHY' | 'DEGRADED' | 'CRITICAL' | 'DOWN';
  cpuPercent: number;
  memoryPercent: number;
  playerCount: number;
  uptimeSeconds: number;
  lastCheckedAt: number;
}

export interface Alert {
  id: string;
  serverId: ServerId;
  metric: MetricName;
  severity: AlertSeverity;
  message: string;
  threshold: number;
  actualValue: number;
  triggeredAt: number;
}

export interface ScalingTrigger {
  metric: MetricName;
  value: number;
  threshold: number;
  action: 'SCALE_UP' | 'SCALE_DOWN';
  timestamp: number;
}

// --- Game Types (minimal, no upstream references) ---

export interface GameState {
  shardCount: number;
  serverNodeCount: number;
  humanPlayerCount: number;
  aiPlayerCount: number;
  tickCount: number;
  meshStatus: 'ACTIVE' | 'DEGRADED' | 'OFFLINE';
}
