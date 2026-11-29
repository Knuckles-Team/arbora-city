// spec: GAME-ANTICHEAT-CORE
// Core anti-cheat types and interfaces

export interface PlayerId {
  id: string;
}

export interface PlayerPosition {
  x: number;
  y: number;
  z: number;
}

export interface PlayerInput {
  playerId: string;
  timestamp: number;
  type: string;
  data: Record<string, unknown>;
}

export interface MovementRecord {
  playerId: string;
  from: PlayerPosition;
  to: PlayerPosition;
  timestamp: number;
}

export interface HitRecord {
  attackerId: string;
  targetId: string;
  timestamp: number;
  hitbox: { x: number; y: number; z: number; radius: number };
}

export interface SuspiciousBehavior {
  playerId: string;
  behaviorType: string;
  evidence: string;
  severity: SeverityLevel;
  timestamp: number;
}

export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Warning {
  playerId: string;
  message: string;
  reason: string;
  timestamp: number;
  warningNumber: number;
}

export interface BanAction {
  playerId: string;
  reason: string;
  duration: number;
  banType: 'TEMPORARY' | 'PERMANENT';
  timestamp: number;
  severity: SeverityLevel;
}

export interface ValidationResult {
  isValid: boolean;
  details: string;
}

export interface SpeedResult {
  isSpeeding: boolean;
  measuredSpeed: number;
  maxSpeed: number;
}

export interface HitTimingResult {
  isConsistent: boolean;
  reactionTimeMs: number;
  thresholdMs: number;
}

export interface BehaviorLogEntry {
  playerId: string;
  eventType: string;
  details: string;
  timestamp: number;
}

export interface WarningResult {
  issued: boolean;
  warning: Warning | null;
}

export interface BanResult {
  banned: boolean;
  ban: BanAction | null;
}
