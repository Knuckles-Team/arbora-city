// GAME-NPC-EMOTIONS-R003

/**
 * Emotion transitions between states.
 * GAME-NPC-EMOTIONS-R003
 */

import type { NpcId, EmotionalState } from '../base-types.js';
import { setEmotion, getCurrentEmotion } from './set.js';

export interface EmotionTransition {
  from: EmotionalState;
  to: EmotionalState;
  durationMs: number;
  smooth: boolean;
  completed: boolean;
}

const activeTransitions = new Map<NpcId, EmotionTransition>();

/**
 * Transition between NPC emotions.
 * GAME-NPC-EMOTIONS-R003
 */
export function transitionEmotion(
  npcId: NpcId,
  toState: EmotionalState,
  durationMs: number = 1000,
  smooth: boolean = true
): EmotionTransition {
  const fromState = getCurrentEmotion(npcId) || 'calm';

  const transition: EmotionTransition = {
    from: fromState,
    to: toState,
    durationMs,
    smooth,
    completed: false,
  };

  activeTransitions.set(npcId, transition);

  // Set the target emotion
  setEmotion(npcId, toState);

  return transition;
}

export function getTransition(npcId: NpcId): EmotionTransition | undefined {
  return activeTransitions.get(npcId);
}

export function completeTransition(npcId: NpcId): boolean {
  const transition = activeTransitions.get(npcId);
  if (transition) {
    transition.completed = true;
    return true;
  }
  return false;
}

export function cancelTransition(npcId: NpcId): boolean {
  return activeTransitions.delete(npcId);
}

export function canTransition(
  from: EmotionalState,
  to: EmotionalState
): boolean {
  // Define which transitions are allowed
  const allowedTransitions: Record<string, EmotionalState[]> = {
    calm: ['alert', 'happiness', 'sadness', 'fear'],
    alert: ['anger', 'fear', 'calm'],
    fear: ['calm', 'alert'],
    anger: ['calm', 'alert', 'fear'],
    happiness: ['calm', 'alert'],
    sadness: ['calm', 'happiness'],
    surprise: ['calm', 'alert', 'fear', 'happiness'],
  };

  const allowed = allowedTransitions[from] || [];
  return allowed.includes(to);
}

export function clearAllTransitions(): void {
  activeTransitions.clear();
}
