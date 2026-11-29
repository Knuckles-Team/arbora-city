// GAME-NPC-DIALOGUE-COMBAT-R004

/**
 * Play casual combat speech from an NPC.
 * GAME-NPC-DIALOGUE-COMBAT-R004
 */

import type { NpcId, DialogueLine } from '../../base-types.js';

export interface CombatBanter {
  npcId: NpcId;
  dialogue: DialogueLine;
  playedAt: number;
}

/**
 * Play casual combat speech from an NPC.
 * GAME-NPC-DIALOGUE-COMBAT-R004
 */
export function playCombatBanter(
  npcId: NpcId
): CombatBanter {
  const banter = [
    'Watch out!',
    'Got one!',
    'Nice hit!',
    'They\'re coming!',
    'Hold the line!',
    'Flank left!',
    'Cover me!',
    'I\'m hit!',
    'One more!',
    'Take that!',
  ];

  const dialogue: DialogueLine = {
    id: `banter-${npcId}`,
    speaker: npcId,
    text: banter[Math.floor(Math.random() * banter.length)],
    delayMs: 0,
    audioCategory: 'combat',
  };

  return {
    npcId,
    dialogue,
    playedAt: Date.now(),
  };
}
