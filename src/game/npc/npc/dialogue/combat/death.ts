// CITY-NPC-R009.3

/**
 * Play an NPC death cry sound.
 * CITY-NPC-R009.3
 */

import type { NpcId, DialogueLine } from '../../base-types.js';

export interface DeathCry {
  npcId: NpcId;
  dialogue: DialogueLine;
  playedAt: number;
  volume: number;
}

/**
 * Play an NPC death cry sound.
 * CITY-NPC-R009.3
 */
export function playDeathCry(
  npcId: NpcId,
  volume: number = 1.0
): DeathCry {
  const cries = [
    'Ahhh!',
    'Nooo...',
    'Ghh...',
    '*gasp*',
    'Help...',
  ];

  const dialogue: DialogueLine = {
    id: `death-${npcId}`,
    speaker: npcId,
    text: cries[Math.floor(Math.random() * cries.length)],
    delayMs: 0,
    audioCategory: 'combat',
  };

  return {
    npcId,
    dialogue,
    playedAt: Date.now(),
    volume,
  };
}
