// GAME-NPC-SLEEP-R003

/**
 * Sleep animation for an NPC.
 * GAME-NPC-SLEEP-R003
 */

import type { NpcId } from '../base-types.js';

export interface SleepAnimationState {
  npcId: NpcId;
  animationId: string;
  playing: boolean;
  startedAt: number;
}

const sleepAnimations = new Map<NpcId, SleepAnimationState>();

/**
 * Play a sleep animation for an NPC.
 * GAME-NPC-SLEEP-R003
 */
export function playSleepAnimation(
  npcId: NpcId
): SleepAnimationState {
  const state: SleepAnimationState = {
    npcId,
    animationId: 'sleep_bed',
    playing: true,
    startedAt: Date.now(),
  };
  sleepAnimations.set(npcId, state);
  return state;
}

export function stopAnimation(npcId: NpcId): void {
  const state = sleepAnimations.get(npcId);
  if (state) {
    state.playing = false;
  }
}

export function isPlayingAnimation(npcId: NpcId): boolean {
  const state = sleepAnimations.get(npcId);
  return state?.playing ?? false;
}

export function clearAnimation(npcId: NpcId): void {
  sleepAnimations.delete(npcId);
}

export function clearAllAnimations(): void {
  sleepAnimations.clear();
}
