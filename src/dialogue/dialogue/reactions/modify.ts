// GAME-DIALOGUE-REACTIONS-R003

import { MoodLevel } from './mood.js';
import { getMoodState, setMood } from './mood.js';

export interface MoodChangeResult {
  previousMood: MoodLevel;
  newMood: MoodLevel;
  change: MoodLevel;
}

/**
 * Modify an NPC's mood by a delta value.
 * @param npcId - The NPC whose mood to modify.
 * @param delta - The mood change amount (positive = friendlier, negative = more hostile).
 * @returns The mood change result.
 */
export function modifyMood(npcId: string, delta: MoodLevel): MoodChangeResult {
  const state = getMoodState(npcId);
  const previousMood = state.level;
  const newLevel: MoodLevel = clamp(previousMood + delta);
  state.level = newLevel;
  state.lastModified = Date.now();

  return {
    previousMood,
    newMood: newLevel,
    change: delta,
  };
}

/**
 * Apply a mood shift based on a dialogue choice outcome.
 */
export function applyChoiceMoodImpact(
  npcId: string,
  choiceId: string,
): MoodChangeResult | null {
  // Mood impacts are defined on choice definitions.
  // At MVP, parse from choice metadata.
  const choiceMeta = getChoiceMoodImpact(choiceId);
  if (choiceMeta === 0) return null;

  return modifyMood(npcId, choiceMeta);
}

/**
 * Set the decay rate for an NPC's mood.
 */
export function setDecayRate(npcId: string, rate: number): void {
  const state = getMoodState(npcId);
  state.decayRate = Math.max(0, rate);
}

/**
 * Get the decay rate for an NPC's mood.
 */
export function getDecayRate(npcId: string): number {
  return getMoodState(npcId).decayRate;
}

/**
 * Reset an NPC's mood to neutral.
 */
export function resetMood(npcId: string): MoodChangeResult {
  return modifyMood(npcId, 0);
}

function getChoiceMoodImpact(choiceId: string): MoodLevel {
  // At MVP, all choices have neutral mood impact.
  // Extend this to read from choice definitions.
  const meta = (globalThis as Record<string, unknown>)['__choiceMoodMap__'] as Record<string, MoodLevel> | undefined;
  if (!meta) return 0;
  return meta[choiceId] ?? 0;
}

function clamp(value: number): MoodLevel {
  if (value < -3) return -3;
  if (value > 3) return 3;
  return value as MoodLevel;
}
