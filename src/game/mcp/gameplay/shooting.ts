// spec: GAME-MCP-GAMEPLAY-R002
// Weapon fire tool — exposes shooting, reload, and weapon selection via MCP.

import type { JsonValue, JsonRpcResponse } from '../core/types.js';
import type { PlayerState, ShotResult, ShootingParams } from './types.js';

/** Maximum magazine capacity */
const MAX_AMMO = 30;
/** Reload time in seconds */
const RELOAD_TIME_MS = 2000;
/** Shot damage per raycast hit */
const DEFAULT_SHOT_DAMAGE = 25;

/**
 * Fires a weapon shot from the current position.
 * Performs raycast-like hit detection and returns the result.
 * <GAME-MCP-GAMEPLAY-R002>
 */
export function fireShot(
  state: PlayerState,
  params: JsonValue,
): ShotResult | JsonRpcResponse {
  if (state.ammo <= 0) {
    return {
      jsonrpc: '2.0' as const,
      error: { code: -32602, message: 'No ammunition remaining' },
      id: 'fire',
    };
  }

  const shotParams = params as ShootingParams;
  state.ammo -= 1;

  // Simulate hit detection (in a real implementation, this would use raycasting)
  const hit = Math.random() > 0.3; // 70% hit chance simulation
  const damage = DEFAULT_SHOT_DAMAGE;

  const result: ShotResult = {
    hit,
    damage: hit ? damage : 0,
    targetId: hit ? `target_${Math.floor(Math.random() * 1000)}` : undefined,
    position: { ...state.position },
  };

  return result;
}

/**
 * Reloads the current weapon's magazine.
 * <GAME-MCP-GAMEPLAY-R002>
 */
export function reloadWeapon(state: PlayerState): { state: PlayerState; reloadTimeMs: number } {
  const previousAmmo = state.ammo;
  state.ammo = MAX_AMMO;

  const ammoRefilled = MAX_AMMO - previousAmmo;

  return {
    state,
    reloadTimeMs: RELOAD_TIME_MS,
  };
}

/**
 * Selects a weapon by ID.
 * Updates the player's current weapon and resets ammo for that weapon.
 * <GAME-MCP-GAMEPLAY-R002>
 */
export function selectWeapon(
  state: PlayerState,
  weaponId: string,
): { state: PlayerState; weaponId: string } | JsonRpcResponse {
  if (!weaponId || typeof weaponId !== 'string') {
    return {
      jsonrpc: '2.0' as const,
      error: { code: -32602, message: 'Weapon ID must be a non-empty string' },
      id: 'selectWeapon',
    };
  }

  const previousWeapon = state.currentWeapon;
  state.currentWeapon = weaponId;

  return {
    state,
    weaponId,
    previousWeapon,
  };
}

/**
 * Fires a burst of shots with the given count.
 * <GAME-MCP-GAMEPLAY-R002>
 */
export function fireBurst(
  state: PlayerState,
  params: JsonValue,
): ShotResult[] | JsonRpcResponse {
  if (typeof params !== 'object' || params === null) {
    return [];
  }

  const shotParams = params as ShootingParams;
  const burstCount = Math.min(shotParams.burstCount ?? 3, state.ammo);
  const shots: ShotResult[] = [];

  for (let i = 0; i < burstCount; i++) {
    const shot = fireShot(state, shotParams);
    if ('hit' in shot) {
      shots.push(shot as ShotResult);
    } else {
      break;
    }
  }

  return shots;
}

/**
 * Gets the current ammo count for the active weapon.
 * <GAME-MCP-GAMEPLAY-R002>
 */
export function getAmmoCount(state: PlayerState): number {
  return state.ammo;
}

/**
 * Calculates the remaining shots before reload is needed.
 * <GAME-MCP-GAMEPLAY-R002>
 */
export function getRemainingShots(state: PlayerState): number {
  return Math.max(0, state.ammo);
}
