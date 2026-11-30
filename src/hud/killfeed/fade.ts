// Fade a kill feed entry over time
// GAME-HUD-KILLFEED-R003

import { KillfeedEntry } from '../types.ts';

export interface FadeOptions {
  fadeDurationMs: number;
  fadeStartDelayMs: number;
  elapsedMs: number;
}

/**
 * Fade a kill feed entry over time.
 * The game fades a kill feed entry over time.
 */
export function fadeKillfeedEntry(
  entry: KillfeedEntry,
  options: FadeOptions,
): KillfeedEntry {
  const { fadeDurationMs = 2000, fadeStartDelayMs = 3000, elapsedMs = 16 } = options;

  if (!entry.fadeStarted) {
    const timeSinceCreation = elapsedMs;
    if (timeSinceCreation > fadeStartDelayMs) {
      entry.fadeStarted = true;
    }
    return entry;
  }

  entry.opacity = Math.max(0, entry.opacity - (elapsedMs / fadeDurationMs));
  return entry;
}

/**
 * Fade all killfeed entries.
 */
export function fadeAllKillfeedEntries(
  entries: KillfeedEntry[],
  options: Omit<FadeOptions, 'elapsedMs'>,
): KillfeedEntry[] {
  const now = Date.now();
  const elapsedPerFrame = 16;

  return entries.map((entry) => {
    const age = now - entry.timestamp;
    return fadeKillfeedEntry(entry, { ...options, elapsedMs: elapsedPerFrame });
  });
}
