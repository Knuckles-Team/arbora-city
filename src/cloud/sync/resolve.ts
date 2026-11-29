// <GAME-CLOUD-SYNC-R004>-R004

import { resolveConflict as storageResolveConflict } from '../storage/conflict.js';

/**
 * Resolve a sync conflict between local and cloud saves.
 * @param slotId - The save slot ID.
 * @param localData - The local data.
 * @param cloudData - The cloud data.
 * @returns The resolution winner ('local' or 'cloud').
 */
export function resolveConflict(
  slotId: string,
  localData: unknown,
  cloudData: unknown,
): 'local' | 'cloud' {
  const result = storageResolveConflict(localData, cloudData, slotId);
  return result.winner;
}
