// <GAME-CLOUD-VERSIONING-R004>-R004

import type { CloudVersion } from '../../persistence/types.js';

/** In-memory version store per slot. */
const versionStore: Map<string, CloudVersion[]> = new Map();

/**
 * List all save versions for a player slot.
 * @param slotId - The save slot ID.
 * @returns Array of version entries.
 */
export function listVersions(slotId: string): CloudVersion[] {
  return versionStore.get(slotId) ?? [];
}

/**
 * List all versioned slots (slots that have any version history).
 * @returns Array of slot IDs that have version history.
 */
export function listVersionedSlots(): string[] {
  return Array.from(versionStore.keys());
}

/**
 * Get the version count for a slot.
 * @param slotId - The save slot ID.
 * @returns The number of versions.
 */
export function getVersionCount(slotId: string): number {
  return (versionStore.get(slotId) ?? []).length;
}
