// GAME-NPC-DIALOGUE-COMBAT-R003

/**
 * Play a retreat call from an NPC.
 * GAME-NPC-DIALOGUE-COMBAT-R003
 */

import type { NpcId, DialogueLine } from '../../base-types.js';

export interface RetreatCall {
  npcId: NpcId;
  dialogue: DialogueLine;
  retreatTo: { x: number; y: number } | null;
  playedAt: number;
}

/**
 * Play a retreat call from an NPC.
 * GAME-NPC-DIALOGUE-COMBAT-R003
 */
export function playRetreatCall(
  npcId: NpcId,
  retreatTarget: { x: number; y: number } | null = null
): RetreatCall {
  const calls = [
    'Fall back!',
    'Retreat! Now!',
    'Move back!',
    'Pull back!',
  ];

  const dialogue: DialogueLine = {
    id: `retreat-${npcId}`,
    speaker: npcId,
    text: calls[Math.floor(Math.random() * calls.length)],
    delayMs: 0,
    audioCategory: 'combat',
  };

  return {
    npcId,
    dialogue,
    retreatTo: retreatTarget,
    playedAt: Date.now(),
  };
}
