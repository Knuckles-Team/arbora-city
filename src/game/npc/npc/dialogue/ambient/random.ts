// CITY-NPC-R009.1

/**
 * Randomly select ambient dialogue.
 * CITY-NPC-R009.1
 */

import type { DialogueLine } from '../../base-types.js';

/**
 * Randomly select ambient dialogue from a pool.
 * CITY-NPC-R009.1
 */
export function randomDialogueSelect(
  lines: DialogueLine[]
): DialogueLine | null {
  if (lines.length === 0) return null;
  return lines[Math.floor(Math.random() * lines.length)];
}

/**
 * Alias for compatibility.
 * CITY-NPC-R009.1
 */
export function getRandomDialogue(
  lines: DialogueLine[]
): DialogueLine | null {
  return randomDialogueSelect(lines);
}

/**
 * Randomly select without replacement (until pool is exhausted).
 * CITY-NPC-R009.1
 */
export function randomDialogueNoRepeat(
  lines: DialogueLine[],
  usedIds: Set<string>
): DialogueLine | null {
  const available = lines.filter(l => !usedIds.has(l.id));
  if (available.length === 0) return null;
  return available[Math.floor(Math.random() * available.length)];
}
