// GAME-AI-EXPLORATION-R001
// Exploration types: Define exploration-related interfaces

export type ExplorationState = 'expanding' | 'investigating' | 'returning' | 'idle';
export type TerrainType = 'open' | 'urban' | 'forested' | 'water' | 'indoor';

export interface ExplorationPoint {
  id: string;
  position: { x: number; y: number; z: number };
  terrain: TerrainType;
  discovered: boolean;
  explored: boolean;
  lastVisited: number;
  discoveredBy: string; // agent ID
}

export interface ExplorationZone {
  id: string;
  name: string;
  bounds: { minX: number; minZ: number; maxX: number; maxZ: number };
  points: Map<string, ExplorationPoint>;
  safetyLevel: number; // 0-100
  lastThreatTime: number;
}

export interface ExplorationResult {
  discoveredPoints: string[];
  completedPoints: string[];
  nextTarget?: string;
  newState: ExplorationState;
}
