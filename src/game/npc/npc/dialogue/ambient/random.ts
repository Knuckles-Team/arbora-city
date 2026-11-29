// GAME-NPC-DIALOGUE-AMBIENT-R004

/**
 * Randomly select ambient dialogue.
 * GAME-NPC-DIALOGUE-AMBIENT-R004
 */

import type { DialogueLine } from '../../base-types.js';

/**
 * Randomly select ambient dialogue from a pool.
 * GAME-NPC-DIALOGUE-AMBIENT-R004
 */
export function randomDialogueSelect(
  lines: DialogueLine[]
): DialogueLine | null {
  if (lines.length === 0) return null;
  return lines[Math.floor(Math.random() * lines.length)];
}

/**
 * Alias for compatibility.
 * GAME-NPC-DIALOGUE-AMBIENT-R004
 */
export function getRandomDialogue(
  lines: DialogueLine[]
): DialogueLine | null {
  return randomDialogueSelect(lines);
}

/**
 * Randomly select without replacement (until pool is exhausted).
 * GAME-NPC-DIALOGUE-AMBIENT-R004
 */
export function randomDialogueNoRepeat(
  lines: DialogueLine[],
  usedIds: Set<string>
): DialogueLine | null {
  const available = lines.filter(l => !usedIds.has(l.id));
  if (available.length === 0) return null;
  return available[Math.floor(Math.random() * available.length)];
}
