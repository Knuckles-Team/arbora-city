// GAME-NPC-DIALOGUE-AMBIENT-R003

/**
 * Play a conversation between nearby NPCs.
 * GAME-NPC-DIALOGUE-AMBIENT-R003
 */

import type { NpcId, DialogueLine } from '../../base-types.js';
import { getAllAmbientTypes } from './define.js';
import { randomDialogueSelect } from './random.js';

export interface NearbyConversation {
  speaker: NpcId;
  listener: NpcId;
  dialogue: DialogueLine;
  playedAt: number;
  distance: number;
}

function defaultDialogue(speaker: NpcId): DialogueLine {
  return {
    id: 'ambient-default',
    speaker,
    text: 'Hello there!',
    delayMs: 0,
  };
}

/**
 * Play a conversation between nearby NPCs.
 * GAME-NPC-DIALOGUE-AMBIENT-R003
 */
export function playNearbyConversation(
  speaker: NpcId,
  listener: NpcId,
  distance: number
): NearbyConversation {
  const types = getAllAmbientTypes();
  let dialogue: DialogueLine;

  if (types.length > 0) {
    const type = types[Math.floor(Math.random() * types.length)];
    const selected = randomDialogueSelect(type.lines);
    dialogue = selected || defaultDialogue(speaker);
  } else {
    dialogue = defaultDialogue(speaker);
  }

  return {
    speaker,
    listener,
    dialogue,
    playedAt: Date.now(),
    distance,
  };
}

export function playConversationChain(
  speakers: NpcId[],
  maxTurns: number = 5
): NearbyConversation[] {
  const conversations: NearbyConversation[] = [];
  const types = getAllAmbientTypes();

  for (let i = 0; i < Math.min(maxTurns, speakers.length); i++) {
    const speaker = speakers[i];
    const listener = speakers[(i + 1) % speakers.length];
    let dialogue: DialogueLine;

    if (types.length > 0) {
      const type = types[Math.floor(Math.random() * types.length)];
      const selected = randomDialogueSelect(type.lines);
      dialogue = selected || defaultDialogue(speaker);
    } else {
      dialogue = defaultDialogue(speaker);
    }

    conversations.push({
      speaker,
      listener,
      dialogue,
      playedAt: Date.now(),
      distance: Math.floor(Math.random() * 3) + 1,
    });
  }

  return conversations;
}
