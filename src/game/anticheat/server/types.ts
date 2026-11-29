// <SPEC-ID>-R001
// Server-side anti-cheat shared types and interfaces

import type { SeverityLevel } from '../core/types.js';

export interface ServerPlayerState {
  playerId: string;
  position: { x: number; y: number; z: number };
  velocity: { x: number; y: number; z: number };
  lastSeen: number;
  tick: number;
}

export interface ServerDamageRecord {
  attackerId: string;
  targetId: string;
  damage: number;
  timestamp: number;
  distance: number;
  hitbox: { x: number; y: number; z: number; radius: number };
}

export interface ClientStateReport {
  playerId: string;
  position: { x: number; y: number; z: number };
  velocity: { x: number; y: number; z: number };
  tick: number;
  serverTick: number;
  timestamp: number;
}

export interface PositionResult {
  valid: boolean;
  drift: number;
  maxDrift: number;
}

export interface DamageResult {
  valid: boolean;
  damage: number;
  maxDamage: number;
  reason: string;
}

export interface VerificationResult {
  valid: boolean;
  tickDrift: number;
  positionDrift: number;
}

export interface KickResult {
  kicked: boolean;
  playerId: string;
  reason: string;
}

export interface ServerSyncReport {
  playerId: string;
  clientTick: number;
  serverTick: number;
  tickDrift: number;
  valid: boolean;
}

export interface AntiCheatServerConfig {
  maxPositionDrift: number;
  maxDamagePerTick: number;
  maxTickDrift: number;
  tickRate: number;
  positionHistorySize: number;
}

export const DEFAULT_SERVER_CONFIG: AntiCheatServerConfig = {
  maxPositionDrift: 50,
  maxDamagePerTick: 100,
  maxTickDrift: 10,
  tickRate: 20,
  positionHistorySize: 30,
};
