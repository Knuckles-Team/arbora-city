// spec: GAME-MCP-MISSION
// MCP mission type definitions — mission state, objectives, and progress exposed via MCP.

import type { JsonValue } from '../core/types.js';

/** Mission states */
export type MissionState = 'available' | 'accepted' | 'in_progress' | 'completed' | 'failed' | 'expired';

/** Objective types */
export type ObjectiveType = 'defeat' | 'deliver' | 'escort' | 'patrol' | 'collect' | 'reach' | 'survive';

/** A single mission objective */
export interface MissionObjective {
  id: string;
  description: string;
  type: ObjectiveType;
  targetCount: number;
  currentCount: number;
  completed: boolean;
  deadlineMs?: number;
  points: number;
}

/** Mission reward definition */
export interface MissionReward {
  type: 'money' | 'experience' | 'item' | 'reputation' | 'unlock';
  amount: number;
  itemId?: string;
  reputationFaction?: string;
  unlockId?: string;
}

/** A mission as exposed via MCP */
export interface Mission {
  id: string;
  title: string;
  description: string;
  state: MissionState;
  objectives: MissionObjective[];
  reward: MissionReward;
  giver?: string;
  location?: { x: number; y: number; z: number };
  acceptedAt?: number;
  completedAt?: number;
  expiredAt?: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'nightmare';
  requiredLevel?: number;
}

/** Mission progress report */
export interface MissionProgress {
  missionId: string;
  objectivesCompleted: number;
  totalObjectives: number;
  progressPct: number;
  isComplete: boolean;
  hasFailed: boolean;
}

/** Mission acceptance response */
export interface MissionAcceptance {
  accepted: boolean;
  mission: Mission;
  requiredLevel?: number;
  reason?: string;
}

export type MissionHandler = (params: JsonValue) => Promise<JsonValue>;
