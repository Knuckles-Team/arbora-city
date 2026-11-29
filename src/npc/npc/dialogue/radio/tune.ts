// GAME-NPC-DIALOGUE-RADIO-R004

/**
 * Tune a radio to a specific frequency.
 * GAME-NPC-DIALOGUE-RADIO-R004
 */

import type { NpcId } from '../../base-types.js';
import { getRadioByFrequency, getAllRadioTypes } from './define.js';

export interface RadioTuningResult {
  npcId: NpcId;
  targetFrequency: number;
  found: boolean;
  radioName: string;
}

/**
 * Tune a radio to a specific frequency.
 * GAME-NPC-DIALOGUE-RADIO-R004
 */
export function tuneFrequency(
  npcId: NpcId,
  targetFrequency: number
): RadioTuningResult {
  const found = getRadioByFrequency(targetFrequency);

  return {
    npcId,
    targetFrequency,
    found: !!found,
    radioName: found?.name || 'unknown',
  };
}

export function listAvailableFrequencies(): number[] {
  return getAllRadioTypes().map(r => r.frequency);
}
