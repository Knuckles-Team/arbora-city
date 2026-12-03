// CITY-NPC-R009.3

/**
 * Play an attack command from an NPC leader.
 * CITY-NPC-R009.3
 */

import type { NpcId, DialogueLine } from '../../base-types.js';

export interface AttackCommand {
  npcId: NpcId;
  dialogue: DialogueLine;
  targets: NpcId[];
  playedAt: number;
}

/**
 * Play an attack command from an NPC leader.
 * CITY-NPC-R009.3
 */
export function playAttackCommand(
  npcId: NpcId,
  targets: NpcId[] = []
): AttackCommand {
  const commands = [
    'Attack them!',
    'Go! Get them!',
    'Strike now!',
    'Engage!',
    'Fire!',
  ];

  const dialogue: DialogueLine = {
    id: `attack-cmd-${npcId}`,
    speaker: npcId,
    text: commands[Math.floor(Math.random() * commands.length)],
    delayMs: 0,
    audioCategory: 'combat',
  };

  return {
    npcId,
    dialogue,
    targets,
    playedAt: Date.now(),
  };
}
