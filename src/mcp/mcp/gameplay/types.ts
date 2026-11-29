// spec: GAME-MCP-GAMEPLAY
// MCP gameplay type definitions and interfaces

import type { JsonValue, JsonRpcResponse } from '../core/types.js';

export interface MovementParams {
  direction: string;
  speed: number;
  duration: number;
}

export interface CameraParams {
  pitch: number;
  yaw: number;
  distance?: number;
  mode?: 'fps' | 'tps';
}

export interface ShootingParams {
  weaponId?: string;
  autoFire?: boolean;
  burstCount?: number;
}

export interface ActionType {
  type: 'crouch' | 'jump' | 'sprint';
  active: boolean;
}

export interface PlayerPosition {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
}

export interface PlayerState {
  position: PlayerPosition;
  health: number;
  isCrouching: boolean;
  isJumping: boolean;
  isSprinting: boolean;
  currentWeapon: string;
  ammo: number;
}

export interface ShotResult {
  hit: boolean;
  damage: number;
  targetId?: string;
  position: PlayerPosition;
}

export type GameplayTool = (params: JsonValue) => Promise<JsonRpcResponse>;
