// GAME-AI-PERCEPTION-R001 to GAME-AI-PERCEPTION-R005
// AI perception types: vision, hearing, range, line of sight, fog of war

export type PerceptionType = 'visual' | 'auditory';

export interface PerceptionRange {
  visualRange: number;
  auditoryRange: number;
}

export interface AiPerceptionOptions {
  visualRange: number;
  auditoryRange: number;
  fov: number; // field of view in degrees
  hearingRadius: number;
}

export interface DetectedEntity {
  entityId: string;
  type: 'player' | 'npc' | 'object' | 'sound';
  distance: number;
  inSight: boolean;
  audible: boolean;
  detectionTime: number;
}

export interface FogOfWarState {
  discovered: Set<string>; // area IDs
  currentVisible: Set<string>;
  lastUpdate: number;
}

export interface LineOfSightResult {
  hasLineOfSight: boolean;
  obstacles: string[];
  distance: number;
}

export interface PerceptionConfig {
  detectionTime: number;
  occlusionCulling: boolean;
  soundDecay: number;
}
