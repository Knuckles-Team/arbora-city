// Remove a kill feed entry after fade completes
// GAME-HUD-KILLFEED-R004

import { type KillfeedEntry } from '../types';

/**
 * Remove a kill feed entry after fade completes.
 * The game removes a kill feed entry after fade completes.
 */
export function removeKilledEntry(
  entries: KillfeedEntry[],
  entryId: string,
): KillfeedEntry[] {
  return entries.filter((e) => e.id !== entryId);
}

/**
 * Clean up fully faded entries.
 */
export function cleanupFadedEntries(entries: KillfeedEntry[]): KillfeedEntry[] {
  const now = Date.now();
  const maxAgeMs = 6000;

  return entries.filter((entry) => {
    const age = now - entry.timestamp;
    if (age > maxAgeMs) return false;
    if (entry.opacity <= 0) return false;
    return true;
  });
}

/**
 * Remove all fade-complete entries from the list.
 */
export function removeFaded(
  entries: KillfeedEntry[],
): { remaining: KillfeedEntry[]; removed: KillfeedEntry[] } {
  const removed: KillfeedEntry[] = [];
  const remaining: KillfeedEntry[] = [];

  for (const entry of entries) {
    if (entry.opacity <= 0 || entry.fadeStarted) {
      removed.push(entry);
    } else {
      remaining.push(entry);
    }
  }

  return { remaining, removed };
}
