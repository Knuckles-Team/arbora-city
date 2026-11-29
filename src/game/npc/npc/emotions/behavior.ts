// GAME-NPC-EMOTIONS-R004

/**
 * Change NPC behavior based on current emotion.
 * GAME-NPC-EMOTIONS-R004
 */

import type { NpcId, EmotionalState } from '../base-types.js';
import { getCurrentEmotion } from './set.js';

export type EmotionBehavior =
  | 'normal'
  | 'alert_behavior'
  | 'flee'
  | 'aggressive'
  | 'social'
  | 'idle'
  | 'hide';

export interface EmotionBehaviorResult {
  npcId: NpcId;
  emotion: EmotionalState;
  behavior: EmotionBehavior;
  confidence: number;
}

const emotionBehaviorMap: Record<EmotionalState, EmotionBehavior> = {
  calm: 'normal',
  alert: 'alert_behavior',
  fear: 'flee',
  anger: 'aggressive',
  happiness: 'social',
  sadness: 'idle',
  surprise: 'alert_behavior',
};

/**
 * Change NPC behavior based on current emotion.
 * GAME-NPC-EMOTIONS-R004
 */
export function getBehaviorFromEmotion(
  npcId: NpcId
): EmotionBehaviorResult {
  const emotion = getCurrentEmotion(npcId) || 'calm';
  const behavior = emotionBehaviorMap[emotion] || 'normal';

  return {
    npcId,
    emotion,
    behavior,
    confidence: 1.0,
  };
}

/**
 * Override the default behavior mapping.
 * GAME-NPC-EMOTIONS-R004
 */
export function overrideBehavior(
  emotion: EmotionalState,
  behavior: EmotionBehavior
): void {
  emotionBehaviorMap[emotion] = behavior;
}

export function getAllBehaviorMappings(): Record<EmotionalState, EmotionBehavior> {
  return { ...emotionBehaviorMap };
}
