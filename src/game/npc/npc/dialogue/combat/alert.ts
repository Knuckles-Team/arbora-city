// CITY-NPC-R009.3

/**
 * Play a combat alert sound from an NPC.
 * CITY-NPC-R009.3
 */

import type { NpcId, DialogueLine } from '../../base-types.js';

export interface CombatAlert {
  npcId: NpcId;
  dialogue: DialogueLine;
  volume: number;
  playedAt: number;
  effectiveRange: number;
}

/**
 * Play a combat alert sound from an NPC.
 * CITY-NPC-R009.3
 */
export function playCombatAlert(
  npcId: NpcId,
  volume: number = 1.0,
  range: number = 50
): CombatAlert {
  const alertTexts = [
    'Help! Attackers!',
    'Danger! Fight!',
    'Attack detected!',
    'Enemy nearby!',
  ];

  const dialogue: DialogueLine = {
    id: `combat-alert-${npcId}`,
    speaker: npcId,
    text: alertTexts[Math.floor(Math.random() * alertTexts.length)],
    delayMs: 0,
    audioCategory: 'combat',
  };

  return {
    npcId,
    dialogue,
    volume,
    playedAt: Date.now(),
    effectiveRange: range,
  };
}
