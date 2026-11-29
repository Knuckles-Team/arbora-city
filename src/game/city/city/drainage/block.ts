// GAME-CITY-DRAINAGE-R004

import { type StormDrain, getDrainById } from './place.js';

/**
 * Block a storm drain so it stops draining water.
 * This happens when a drain reaches capacity.
 * @param drains - All storm drains.
 * @param drainId - ID of the drain to block.
 * @returns true if the drain was found and blocked.
 */
export function blockDrain(drains: StormDrain[], drainId: number): boolean {
  const drain = getDrainById(drainId, drains);
  if (!drain) return false;

  drain.blocked = true;
  drain.full = true;
  return true;
}

/**
 * Unblock a previously blocked drain.
 * @param drains - All storm drains.
 * @param drainId - ID of the drain to unblock.
 * @returns true if the drain was found and unblocked.
 */
export function unblockDrain(drains: StormDrain[], drainId: number): boolean {
  const drain = getDrainById(drainId, drains);
  if (!drain) return false;

  drain.blocked = false;
  drain.full = false;
  drain.currentLoad = 0;
  return true;
}

/**
 * Check if a drain is full and needs blocking.
 * @param drain - The drain to check.
 * @returns true if the drain is full.
 */
export function isDrainFull(drain: StormDrain): boolean {
  return drain.currentLoad >= drain.capacity * 0.95;
}

/**
 * Automatically block all full drains.
 * @param drains - All storm drains.
 * @returns Number of drains blocked.
 */
export function blockAllFullDrains(drains: StormDrain[]): number {
  let blockedCount = 0;
  for (const drain of drains) {
    if (!drain.blocked && isDrainFull(drain)) {
      drain.blocked = true;
      drain.full = true;
      blockedCount++;
    }
  }
  return blockedCount;
}

/**
 * Clear all drain blockages (e.g. after rainfall ends).
 * @param drains - All storm drains.
 * @returns Number of drains cleared.
 */
export function clearAllBlocks(drains: StormDrain[]): number {
  let cleared = 0;
  for (const drain of drains) {
    if (drain.blocked) {
      drain.blocked = false;
      drain.full = false;
      drain.currentLoad = 0;
      cleared++;
    }
  }
  return cleared;
}
