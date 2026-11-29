// <SPEC-ID>-R001
// Behavior analysis shared types and interfaces

import type { SeverityLevel } from '../core/types.js';

export type BehaviorEventType =
  | 'movement'
  | 'combat'
  | 'interaction'
  | 'position'
  | 'input'
  | 'network'
  | 'aim';

export interface BehaviorEvent {
  playerId: string;
  eventType: BehaviorEventType;
  details: Record<string, unknown>;
  timestamp: number;
  tick: number;
}

export interface BehaviorProfile {
  playerId: string;
  events: BehaviorEvent[];
  thresholds: BehaviorThresholds;
  flags: BehaviorFlag[];
  lastUpdated: number;
}

export interface BehaviorThresholds {
  maxAimDeltaPerTick: number;
  maxCombatEventsPerMinute: number;
  maxPositionJumpsPerMinute: number;
  maxInputRate: number;
  minReactionTimeMs: number;
  maxReactionTimeMs: number;
}

export interface BehaviorFlag {
  playerId: string;
  flagType: string;
  severity: SeverityLevel;
  evidence: string;
  timestamp: number;
  resolved: boolean;
}

export interface BehaviorCheckResult {
  exceeded: boolean;
  thresholdName: string;
  currentValue: number;
  thresholdValue: number;
  playerId: string;
}

export interface BehaviorReviewEntry {
  playerId: string;
  flags: BehaviorFlag[];
  profile: BehaviorProfile;
  reviewStatus: 'PENDING' | 'REVIEWED' | 'ACTIONED';
  reviewedBy: string | null;
  reviewedAt: number | null;
  notes: string;
}

export interface BehaviorAnalyzerConfig {
  profileHistorySize: number;
  defaultThresholds: BehaviorThresholds;
  flagCooldownMs: number;
}

export const DEFAULT_BEHAVIOR_THRESHOLDS: BehaviorThresholds = {
  maxAimDeltaPerTick: 15,
  maxCombatEventsPerMinute: 60,
  maxPositionJumpsPerMinute: 20,
  maxInputRate: 60,
  minReactionTimeMs: 150,
  maxReactionTimeMs: 500,
};

export const DEFAULT_BEHAVIOR_CONFIG: BehaviorAnalyzerConfig = {
  profileHistorySize: 100,
  defaultThresholds: DEFAULT_BEHAVIOR_THRESHOLDS,
  flagCooldownMs: 30000,
};
