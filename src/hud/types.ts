// HUD shared types and interfaces
// GAME-HUD-HEALTH-R001, GAME-HUD-MINIMAP-R001, GAME-HUD-CHAT-R001,
// GAME-HUD-KILLFEED-R001, GAME-HUD-NOTIFICATIONS-R001, GAME-HUD-OBJECTIVES-R001,
// GAME-HUD-COMPASS-R001, GAME-HUD-CROSSHAIR-R001, GAME-HUD-PING-DISPLAY-R001,
// GAME-HUD-SCOREBOARD-R001, GAME-HUD-DAMAGE-INDICATOR-R001, GAME-HUD-CHAT-DISPLAY-R001,
// GAME-HUD-MINIMAP-ENTITIES-R001, GAME-HUD-MINIMAP-OBJECTIVES-R001,
// GAME-HUD-MINIMAP-ROTATION-R001, GAME-HUD-NOTIFICATION-TYPES-R001

/**
 * 2D position on the HUD or minimap.
 */
export interface Vector2 {
  x: number;
  y: number;
}

/**
 * 2D rectangle region.
 */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * RGBA color with alpha channel.
 */
export interface Color {
  r: number;
  g: number;
  b: number;
  a: number;
}

/**
 * Chat message data structure.
 */
export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  channel: ChatChannel;
  timestamp: number;
  formatted?: string;
}

export type ChatChannel = 'global' | 'team' | 'proximity';

/**
 * Chat source type for formatting.
 */
export type ChatSource = 'global' | 'say' | 'team';

/**
 * Health bar state.
 */
export interface HealthBarState {
  current: number;
  maximum: number;
  display: number;
  visible: boolean;
  color: Color;
  isPulsing: boolean;
  pulsePhase: number;
  decreaseProgress: number;
  healthBarUpdated: boolean;
}

/**
 * Minimap entity types.
 */
export type EntityType = 'player' | 'npc' | 'vehicle' | 'objective' | 'unknown';

/**
 * Minimap entity position.
 */
export interface MinimapEntity {
  id: string;
  type: EntityType;
  position: Vector2;
  heading: number;
  visible: boolean;
  icon?: string;
}

/**
 * Minimap state.
 */
export interface MinimapState {
  visible: boolean;
  zoom: number;
  rotation: number;
  northUp: boolean;
  entities: MinimapEntity[];
  canvasSize: Rect;
}

/**
 * Killfeed entry.
 */
export interface KillfeedEntry {
  id: string;
  attacker: string;
  victim: string;
  weapon: string;
  timestamp: number;
  opacity: number;
  fadeStarted: boolean;
}

/**
 * Notification type.
 */
export type NotificationType = 'info' | 'warning' | 'error';

/**
 * Notification priority levels.
 */
export type NotificationPriority = 'low' | 'normal' | 'high' | 'critical';

/**
 * Notification data.
 */
export interface Notification {
  id: string;
  type: NotificationType;
  priority: NotificationPriority;
  text: string;
  icon?: string;
  timestamp: number;
  visible: boolean;
  autoDismissAfter: number;
  dismissed: boolean;
}

/**
 * Objective data.
 */
export interface Objective {
  id: string;
  text: string;
  type: string;
  icon?: string;
  progress: number;
  complete: boolean;
  order: number;
}

/**
 * Compass direction.
 */
export interface CompassDirection {
  label: string;
  angle: number;
  visible: boolean;
}

/**
 * Compass state.
 */
export interface CompassState {
  visible: boolean;
  heading: number;
  objectiveMarker: CompassDirection | null;
  directions: CompassDirection[];
}

/**
 * Crosshair style.
 */
export type CrosshairStyle = 'classic' | 'dots' | 'ring' | 'dynamic' | 'minimal';

/**
 * Crosshair state.
 */
export interface CrosshairState {
  visible: boolean;
  style: CrosshairStyle;
  gap: number;
  size: number;
  color: Color;
  isWide: boolean;
}

/**
 * Ping quality level.
 */
export type PingQuality = 'excellent' | 'good' | 'fair' | 'poor' | 'critical';

/**
 * Ping display state.
 */
export interface PingDisplayState {
  value: number;
  quality: PingQuality;
  color: Color;
  icon: string;
  visible: boolean;
}

/**
 * Player stats on scoreboard.
 */
export interface PlayerStats {
  id: string;
  name: string;
  team: string;
  score: number;
  kills: number;
  deaths: number;
  assists: number;
  ping: number;
}

/**
 * Team aggregate scores.
 */
export interface TeamScore {
  team: string;
  totalScore: number;
  playerCount: number;
  averagePing: number;
}

/**
 * Scoreboard state.
 */
export interface ScoreboardState {
  visible: boolean;
  players: PlayerStats[];
  teams: TeamScore[];
  sortBy: keyof PlayerStats;
  sortAscending: boolean;
}

/**
 * Chat display state (internal to chat module).
 */
export interface ChatDisplayState {
  messages: ChatMessage[];
  visible: boolean;
  inputText: string;
  channel: ChatChannel;
  scrollTargetIndex?: number;
}

/**
 * Direction of incoming damage.
 */
export interface DamageDirection {
  angle: number;
  strength: number;
  visible: boolean;
}

/**
 * Damage indicator state.
 */
export interface DamageIndicatorState {
  flashActive: boolean;
  flashOpacity: number;
  pulseActive: boolean;
  pulseOpacity: number;
  direction: DamageDirection | null;
  healthBarUpdated: boolean;
}
