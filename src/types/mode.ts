// GAME-MODES-CORE — Shared mode types
// GAME-MODES-CORE-R001

export interface WorldPosition {
  x: number;
  y: number;
  z: number;
}

export type MatchStatus = 'idle' | 'active' | 'paused' | 'ended';

export interface PlayerInfo {
  playerId: string;
  playerName: string;
  position: WorldPosition;
  alive: boolean;
}

export interface MatchResult {
  winner?: string;
  winnerTeam?: string;
  reason: string;
  endTime: number;
  finalScores?: Record<string, number>;
}
