// GAME-NPC-EMOTIONS-R001

/**
 * Set NPC emotion states.
 * GAME-NPC-EMOTIONS-R001
 */

import type { NpcId, EmotionalState } from '../base-types.js';

export interface EmotionConfig {
  npcId: NpcId;
  state: EmotionalState;
  intensity: number;    // 0-1
  lastChanged: number;
  durationMs?: number;
}

const emotionStates = new Map<NpcId, EmotionConfig>();

/**
 * Set an NPC's current emotion state.
 * GAME-NPC-EMOTIONS-R001
 */
export function setEmotion(
  npcId: NpcId,
  state: EmotionalState,
  intensity: number = 1.0
): EmotionConfig {
  if (isNaN(intensity) || intensity < 0 || intensity > 1) {
    throw new Error(`Invalid emotion intensity: ${intensity}`);
  }

  const config: EmotionConfig = {
    npcId,
    state,
    intensity,
    lastChanged: Date.now(),
  };

  emotionStates.set(npcId, config);
  return config;
}

export function getEmotion(npcId: NpcId): EmotionConfig | undefined {
  return emotionStates.get(npcId);
}

export function isEmotional(npcId: NpcId, minIntensity: number = 0.5): boolean {
  const config = emotionStates.get(npcId);
  return config !== undefined && config.intensity >= minIntensity;
}

export function getCurrentEmotion(npcId: NpcId): EmotionalState | null {
  const config = emotionStates.get(npcId);
  return config ? config.state : null;
}

export function clearEmotion(npcId: NpcId): void {
  emotionStates.delete(npcId);
}

export function clearAllEmotions(): void {
  emotionStates.clear();
}

export function setEmotionWithDuration(
  npcId: NpcId,
  state: EmotionalState,
  intensity: number,
  durationMs: number
): EmotionConfig {
  const config = setEmotion(npcId, state, intensity);
  config.durationMs = durationMs;
  return config;
}
