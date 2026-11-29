// GAME-NPC-DIALOGUE-COMBAT-R002

/**
 * Play an attack command from an NPC leader.
 * GAME-NPC-DIALOGUE-COMBAT-R002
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
 * GAME-NPC-DIALOGUE-COMBAT-R002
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
