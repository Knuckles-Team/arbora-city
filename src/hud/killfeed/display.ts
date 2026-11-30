// Display the kill feed on screen
// GAME-HUD-KILLFEED-R002

import { KillfeedEntry } from '../types.ts';

export interface KillfeedDisplayOptions {
  position: { x: number; y: number };
  spacing: number;
  maxVisible: number;
  fontFamily?: string;
  fontSize?: number;
  textColor?: string;
}

/**
 * Display the kill feed on screen.
 * The game displays the kill feed on screen.
 */
export function displayKillfeed(
  entries: KillfeedEntry[],
  options: KillfeedDisplayOptions,
): string[] {
  const { maxVisible = 10, spacing = 20, fontFamily = 'monospace', fontSize = 12, textColor = '#ffffff' } = options;

  const maxAgeMs = 5000;
  const now = Date.now();
  const visibleEntries = entries
    .filter((entry) => now - entry.timestamp < maxAgeMs)
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, maxVisible);

  const displayLines: string[] = [];
  for (const entry of visibleEntries) {
    const line = `${entry.attacker} [${entry.weapon}] ${entry.victim}`;
    displayLines.push(line);
  }

  return displayLines;
}

/**
 * Get killfeed entries sorted by recency.
 */
export function getRecentKillfeed(
  entries: KillfeedEntry[],
  limit: number = 10,
): KillfeedEntry[] {
  return [...entries]
    .filter((e) => !e.fadeStarted)
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, limit);
}
