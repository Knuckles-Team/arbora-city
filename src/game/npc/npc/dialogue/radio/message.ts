// GAME-NPC-DIALOGUE-RADIO-R003

/**
 * Send a radio message to nearby NPCs.
 * GAME-NPC-DIALOGUE-RADIO-R003
 */

import type { NpcId, Vec3 } from '../../base-types.js';
import { getRadioByFrequency, getAllRadioTypes } from './define.js';

export interface RadioMessage {
  senderId: NpcId;
  recipientIds: NpcId[];
  frequency: number;
  message: string;
  sentAt: number;
}

/**
 * Send a radio message to nearby NPCs.
 * GAME-NPC-DIALOGUE-RADIO-R003
 */
export function sendMessage(
  senderId: NpcId,
  message: string,
  origin: Vec3,
  allNpcPositions: Map<NpcId, Vec3>,
  frequency: number = 156.8
): RadioMessage {
  const radio = getRadioByFrequency(frequency) || getAllRadioTypes()[0];
  const range = radio?.range ?? 100;

  const recipients: NpcId[] = [];
  for (const [npcId, pos] of allNpcPositions) {
    const dx = pos.x - origin.x;
    const dy = pos.y - origin.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist <= range && dist > 0) {
      recipients.push(npcId);
    }
  }

  return {
    senderId,
    recipientIds: recipients,
    frequency,
    message,
    sentAt: Date.now(),
  };
}
