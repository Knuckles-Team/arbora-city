// CITY-ONLINE-R007.9 — Define checkpoints for the race route

import { type WorldPosition } from '../../types/mode';

import { dcos, dsin } from '../../../engine/arch/detmath'
export interface RaceCheckpoint {
  id: string;
  position: WorldPosition;
  active: boolean;
  index: number;
}

const checkpoints: RaceCheckpoint[] = [];

/**
 * Define checkpoints for the race route.
 * CITY-ONLINE-R007.9
 */
export function defineCheckpoints(count: number, radius: number): RaceCheckpoint[] {
  checkpoints.length = 0;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count;
    checkpoints.push({
      id: `checkpoint-${i}`,
      position: { x: dcos(angle) * radius, y: 0, z: dsin(angle) * radius },
      active: i === 0,
      index: i,
    });
  }
  return checkpoints;
}

/**
 * Get all checkpoints.
 */
export function getCheckpoints(): RaceCheckpoint[] {
  return checkpoints;
}

/**
 * Get the active checkpoint.
 */
export function getActiveCheckpoint(): RaceCheckpoint | null {
  return checkpoints.find(c => c.active) ?? null;
}

/**
 * Advance to the next checkpoint.
 */
export function advanceCheckpoint(): boolean {
  const currentIndex = checkpoints.findIndex(c => c.active);
  if (currentIndex < 0 || currentIndex >= checkpoints.length - 1) return false;

  checkpoints[currentIndex].active = false;
  checkpoints[currentIndex + 1].active = true;
  return true;
}

/**
 * Check if a position is near a checkpoint.
 */
export function isNearCheckpoint(position: WorldPosition): boolean {
  const active = getActiveCheckpoint();
  if (!active) return false;
  const dx = position.x - active.position.x;
  const dz = position.z - active.position.z;
  return Math.sqrt(dx * dx + dz * dz) <= 20;
}

/**
 * Get checkpoint count.
 */
export function getCheckpointCount(): number {
  return checkpoints.length;
}

/**
 * Clear checkpoints (for testing).
 */
export function clearCheckpoints(): void {
  checkpoints.length = 0;
}
