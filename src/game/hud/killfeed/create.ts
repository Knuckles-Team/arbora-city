// Create a new kill feed entry
// GAME-HUD-KILLFEED-R001

import { type KillfeedEntry } from '../types';

export interface KillfeedEntryOptions {
  attacker: string;
  victim: string;
  weapon: string;
}

/**
 * Create a new kill feed entry.
 * The game creates a new kill feed entry.
 */
export function createKillfeedEntry(options: KillfeedEntryOptions): KillfeedEntry {
  return {
    id: `kill-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    attacker: options.attacker,
    victim: options.victim,
    weapon: options.weapon,
    timestamp: Date.now(),
    opacity: 1.0,
    fadeStarted: false,
  };
}

/**
 * Batch create killfeed entries from game events.
 */
export function createKillfeedEntries(
  events: Array<{ attacker: string; victim: string; weapon: string }>,
): KillfeedEntry[] {
  return events.map((event) => createKillfeedEntry(event));
}
