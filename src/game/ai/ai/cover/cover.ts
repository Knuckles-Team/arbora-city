// GAME-AI-COVER-R001
// Cover types: Define cover-related interfaces and enums

export type CoverType = 'hard' | 'soft' | 'partial' | 'none';
export type CoverStatus = 'inCover' | 'movingToCover' | 'exposed';

export interface CoverPoint {
  id: string;
  position: { x: number; y: number; z: number };
  type: CoverType;
  protection: number; // 0.0 to 1.0
  lineOfSightBlocked: boolean;
  reachable: boolean;
}

export interface CoverSelectionResult {
  selectedCover: CoverPoint | null;
  distance: number;
  coverQuality: number;
  status: CoverStatus;
}

export interface CoverEvaluationParams {
  threats: { id: string; position: { x: number; y: number; z: number } }[];
  currentPos: { x: number; y: number; z: number };
  maxMoveDistance: number;
  preferredCoverType?: CoverType;
}
