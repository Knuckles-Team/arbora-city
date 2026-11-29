// GAME-DIALOGUE-REACTIONS-R007

import { MoodLevel } from './mood.js';
import { getMoodState, getAllMoods } from './mood.js';

/**
 * Apply mood decay for an NPC based on elapsed time.
 * @param npcId - The NPC whose mood decays.
 * @param elapsedSeconds - Time elapsed since last mood modification.
 */
export function applyDecay(npcId: string, elapsedSeconds: number): void {
  const state = getMoodState(npcId);
  if (state.decayRate <= 0) return;

  const decayAmount = state.decayRate * elapsedSeconds;
  const currentLevel = state.level;

  // Decay moves toward neutral (MoodLevel.Neutral = 0)
  if (currentLevel < MoodLevel.Neutral) {
    // Negative mood decays toward neutral (increases)
    const newLevel: MoodLevel = clamp(currentLevel + decayAmount);
    state.level = newLevel;
  } else if (currentLevel > MoodLevel.Neutral) {
    // Positive mood decays toward neutral (decreases)
    const newLevel: MoodLevel = clamp(currentLevel - decayAmount);
    state.level = newLevel;
  }
  // If already neutral, no decay needed

  state.lastModified = Date.now();
}

/**
 * Apply decay for all NPCs.
 * @param elapsedSeconds - Time elapsed since last update.
 */
export function decayAll(elapsedSeconds: number): void {
  for (const state of getAllMoods()) {
    applyDecay(state.npcId, elapsedSeconds);
  }
}

/**
 * Get the time remaining until an NPC's mood reaches neutral.
 */
export function timeToNeutral(npcId: string): number {
  const state = getMoodState(npcId);
  if (state.level === MoodLevel.Neutral) return 0;
  if (state.decayRate <= 0) return Infinity;
  return Math.abs(state.level) / state.decayRate;
}

/**
 * Get the decay amount for an NPC in one second.
 */
export function decayPerSecond(npcId: string): number {
  const state = getMoodState(npcId);
  return Math.abs(state.level) > 0 ? state.decayRate : 0;
}

function clamp(value: number): MoodLevel {
  if (value < -3) return -3;
  if (value > 3) return 3;
  return Math.round(value) as MoodLevel;
}
