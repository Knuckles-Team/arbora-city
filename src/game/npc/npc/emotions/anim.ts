// GAME-NPC-EMOTIONS-R002

/**
 * Play emotion-specific animations.
 * GAME-NPC-EMOTIONS-R002
 */

import type { NpcId, EmotionalState } from '../base-types.js';

export interface EmotionAnimation {
  npcId: NpcId;
  emotion: EmotionalState;
  animationId: string;
  startTime: number;
  durationMs: number;
  loop: boolean;
  playing: boolean;
}

const playingAnimations = new Map<NpcId, EmotionAnimation>();

/**
 * Play an emotion-specific animation.
 * GAME-NPC-EMOTIONS-R002
 */
export function playEmotionAnimation(
  npcId: NpcId,
  emotion: EmotionalState
): EmotionAnimation {
  const animationMap: Record<EmotionalState, string> = {
    calm: 'idle_calm',
    alert: 'stand_alert',
    fear: 'cower_fear',
    anger: 'punch_anger',
    happiness: 'laugh_happy',
    sadness: 'sit_sad',
    surprise: 'jump_surprise',
  };

  const anim: EmotionAnimation = {
    npcId,
    emotion,
    animationId: animationMap[emotion] || 'idle_generic',
    startTime: Date.now(),
    durationMs: 3000,
    loop: false,
    playing: true,
  };

  playingAnimations.set(npcId, anim);
  return anim;
}

export function stopEmotionAnim(npcId: NpcId): void {
  const anim = playingAnimations.get(npcId);
  if (anim) {
    anim.playing = false;
  }
}

export function isEmotionPlaying(npcId: NpcId): boolean {
  const anim = playingAnimations.get(npcId);
  return anim?.playing === true;
}

export function getPlayingAnimation(npcId: NpcId): EmotionAnimation | undefined {
  return playingAnimations.get(npcId);
}

export function clearEmotionAnim(npcId: NpcId): void {
  playingAnimations.delete(npcId);
}

export function clearAllEmotionAnims(): void {
  playingAnimations.clear();
}

export function playAnimation(
  npcId: NpcId,
  animationId: string,
  durationMs: number = 3000,
  loop: boolean = false
): EmotionAnimation {
  const anim: EmotionAnimation = {
    npcId,
    emotion: 'calm',
    animationId,
    startTime: Date.now(),
    durationMs,
    loop,
    playing: true,
  };
  playingAnimations.set(npcId, anim);
  return anim;
}
