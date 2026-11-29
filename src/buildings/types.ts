// Building-related data structures
// GAME-BUILDINGS-DOORS, GAME-BUILDINGS-INTERIORS, GAME-BUILDINGS-STAIRS

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

// ============================================================
// Door types (GAME-BUILDINGS-DOORS)
// ============================================================

export interface DoorState {
  id: string;
  buildingId: string;
  roomId?: string;
  position: { x: number; y: number; z: number };
  rotation: number;
  isOpen: boolean;
  isLocked: boolean;
  locked: boolean;
  jammed: boolean;
  jammedAt: number;
  health: number;
  destroyed: boolean;
  destroyCause?: string;
  destroyedAt?: number;
  damaged?: boolean;
  damageCount?: number;
  autoCloseEnabled?: boolean;
  autoCloseTimeout?: number;
  autoCloseActive?: boolean;
  autoCloseTimer?: number;
  closeTrigger?: 'player' | 'timer' | 'manual';
  closing?: boolean;
  closedAt?: number;
  opening?: boolean;
  openProgress?: number;
  playingOpenSound?: boolean;
  playingCloseSound?: boolean;
  soundPlayed?: string;
  soundTimestamp?: number;
  requiredKey?: string | null;
  requiredCode?: string | null;
  keyRequired?: boolean;
  codeRequired?: boolean;
  lockedBy?: string | null;
  lockedAt?: number;
  unlockedBy?: string | null;
  unlockedAt?: number;
  lastOpenedBy?: string | null;
  lastOpenedAt?: number;
  canOpen: boolean;
  canClose: boolean;
  canLock: boolean;
  canUnlock: boolean;
  canJam: boolean;
  canUnjam: boolean;
  canDestroy: boolean;
  playerCanInteract: boolean;
}

export interface InteriorDoor extends DoorState {
  fromRoomId: string;
  toRoomId: string;
  interior: boolean;
}

// ============================================================
// Room types (GAME-BUILDINGS-INTERIORS)
// ============================================================

export interface Room {
  id: string;
  buildingId: string;
  floor: number;
  type: string;
  position: { x: number; z: number; width: number; depth: number; height: number };
  doors: DoorState[];
  furniture: Furniture[];
  interactiveObjects: InteractiveObject[];
  connectedRooms: string[];
  isLit: boolean;
  ambientLight: number;
  pointLights: PointLight[];
  spawnedNpcs: SpawnedNpc[];
}

export interface Furniture {
  id: string;
  type: string;
  position: Vector3;
  rotation: number;
  scale: number;
  interactable: boolean;
  occupied: boolean;
}

export interface InteractiveObject {
  id: string;
  type: string;
  position: Vector3;
  interactable: boolean;
  locked: boolean;
  playerCanInteract: (playerId: string) => boolean;
  description?: string;
}

export interface PointLight {
  id: string;
  position: Vector3;
  color: { r: number; g: number; b: number };
  intensity: number;
  range: number;
  enabled?: boolean;
}

export interface SpawnedNpc {
  id: string;
  type: string;
  roomId: string;
  position: Vector3;
  role: string;
  active: boolean;
}

// ============================================================
// Staircase / Elevator types (GAME-BUILDINGS-STAIRS)
// ============================================================

export interface Staircase {
  id: string;
  buildingId: string;
  fromFloor: number;
  toFloor: number;
  position: Vector3;
  width: number;
  steps: number;
  stepHeight: number;
  stepDepth: number;
  turn: 'none' | 'quarter' | 'half';
  active: boolean;
  direction: 'up' | 'down';
}

export interface Elevator {
  id: string;
  buildingId: string;
  position: Vector3;
  currentFloor: number;
  targetFloor: number;
  moving: boolean;
  doorsOpen: boolean;
  capacity: number;
  currentOccupancy: number;
  floors: number[];
  speed: number;
  active: boolean;
}
