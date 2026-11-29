// GAME-NPC-DIALOGUE-RADIO-R002

/**
 * Play radio chatter from an NPC.
 * GAME-NPC-DIALOGUE-RADIO-R002
 */

import type { NpcId, DialogueLine } from '../../base-types.js';
import { getAllRadioTypes } from './define.js';

export interface RadioChatter {
  npcId: NpcId;
  dialogue: DialogueLine;
  radioType: string;
  frequency: number;
  staticLevel: number;
  receivedAt: number;
}

/**
 * Play radio chatter from an NPC.
 * GAME-NPC-DIALOGUE-RADIO-R002
 */
export function playRadioChatter(
  npcId: NpcId,
  radioId: string = ''
): RadioChatter {
  let radioType = getAllRadioTypes()[0] || {
    id: 'default',
    name: 'Default Radio',
    frequency: 156.8,
    range: 100,
    encryption: false,
    staticLevel: 0.1,
    enabled: true,
  };

  if (radioId) {
    const found = getRadioType(radioId);
    if (found) {
      radioType = found;
    }
  }

  const messages = [
    'Base, this is unit one.',
    'Copy that, moving in.',
    'Over and out.',
    'Roger that.',
    'Copy copy.',
    'Acknowledged.',
    'Standing by.',
  ];

  const dialogue: DialogueLine = {
    id: `radio-${npcId}-${Date.now()}`,
    speaker: npcId,
    text: messages[Math.floor(Math.random() * messages.length)],
    delayMs: 500,
    audioCategory: 'radio',
  };

  return {
    npcId,
    dialogue,
    radioType: radioType.id,
    frequency: radioType.frequency,
    staticLevel: radioType.staticLevel,
    receivedAt: Date.now(),
  };
}

function getRadioType(id: string) {
  return getAllRadioTypes().find(r => r.id === id);
}
