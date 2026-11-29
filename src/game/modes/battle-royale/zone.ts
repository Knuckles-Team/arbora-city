// GAME-MODES-BATTLE-ROYALE-R002 — Spawn the initial safe zone

import { type WorldPosition } from '../../types/mode';
import { getBRMatchState, type BRZone } from './start';

/**
 * Spawn the initial safe zone.
 * GAME-MODES-BATTLE-ROYALE-R002
 */
export function spawnZone(center: WorldPosition, radius: number): BRZone {
  const state = getBRMatchState();
  state.currentZone = { center, radius, shrinkPhase: 'initial' };
  return state.currentZone;
}

/**
 * Get the current safe zone.
 */
export function getCurrentZone(): BRZone {
  return getBRMatchState().currentZone;
}

/**
 * Get the initial zone based on settings.
 */
export function getDefaultZone(): BRZone {
  const state = getBRMatchState();
  return { center: { x: 0, y: 0, z: 0 }, radius: state.settings.initialZoneRadius, shrinkPhase: 'initial' };
}

/**
 * Check if a position is inside the safe zone.
 */
export function isInsideZone(position: WorldPosition): boolean {
  const zone = getBRMatchState().currentZone;
  const dx = position.x - zone.center.x;
  const dz = position.z - zone.center.z;
  return Math.sqrt(dx * dx + dz * dz) <= zone.radius;
}
