// GAME-NPC-DIALOGUE-AMBIENT-R002

/**
 * Play ambient idle chatter from an NPC.
 * GAME-NPC-DIALOGUE-AMBIENT-R002
 */

import type { NpcId, DialogueLine } from '../../base-types.js';
import { getAllAmbientTypes } from './define.js';
import { randomDialogueSelect } from './random.js';
import { setCooldown } from './cooldown.js';

export interface ChatterPlayback {
  npcId: NpcId;
  dialogue: DialogueLine;
  playedAt: number;
  cooldownSeconds: number;
}

let cooldownSeconds = 30;

function defaultDialogue(npcId: NpcId): DialogueLine {
  return {
    id: 'chatter-default',
    speaker: npcId,
    text: '...',
    delayMs: 0,
  };
}

/**
 * Play ambient idle chatter from an NPC.
 * GAME-NPC-DIALOGUE-AMBIENT-R002
 */
export function playChatter(
  npcId: NpcId
): ChatterPlayback {
  const types = getAllAmbientTypes();
  let dialogue: DialogueLine;

  if (types.length > 0) {
    const type = types[Math.floor(Math.random() * types.length)];
    const selected = randomDialogueSelect(type.lines);
    dialogue = selected || defaultDialogue(npcId);
  } else {
    dialogue = defaultDialogue(npcId);
  }

  setCooldown(npcId);

  return {
    npcId,
    dialogue,
    playedAt: Date.now(),
    cooldownSeconds,
  };
}

export function setChatterCooldown(seconds: number): void {
  cooldownSeconds = Math.max(1, seconds);
}
