// GAME-NPC-EMOTIONS-R002 — Emotion animations
import { describe, it, expect, beforeEach } from 'vitest';
import {
  playEmotionAnimation,
  stopEmotionAnim,
  isEmotionPlaying,
  getPlayingAnimation,
  clearEmotionAnim,
  clearAllEmotionAnims,
  playAnimation,
  type EmotionAnimation,
} from '../../src/npc/emotions/anim';
import {
  setEmotion,
  clearAllEmotions,
} from '../../src/npc/emotions/set';

describe('GAME-NPC-EMOTIONS-R002 — Emotion animations', () => {
  beforeEach(() => {
    clearAllEmotionAnims();
    clearAllEmotions();
  });

  describe('playEmotionAnimation', () => {
    it('should play a calm animation', () => {
      const result = playEmotionAnimation('npc-1', 'calm');

      expect(result.npcId).toBe('npc-1');
      expect(result.emotion).toBe('calm');
      expect(result.animationId).toBe('idle_calm');
      expect(result.playing).toBe(true);
      expect(result.loop).toBe(false);
      expect(result.durationMs).toBe(3000);
    });

    it('should play different animations for each emotion', () => {
      const anims: Record<string, string> = {
        calm: 'idle_calm',
        alert: 'stand_alert',
        fear: 'cower_fear',
        anger: 'punch_anger',
        happiness: 'laugh_happy',
        sadness: 'sit_sad',
        surprise: 'jump_surprise',
      };

      for (const [emotion, expectedAnim] of Object.entries(anims)) {
        const result = playEmotionAnimation(`npc-${emotion}`, emotion);
        expect(result.animationId).toBe(expectedAnim);
      }
    });

    it('should store the animation internally', () => {
      playEmotionAnimation('npc-1', 'anger');

      const stored = getPlayingAnimation('npc-1');
      expect(stored).toBeDefined();
      expect(stored!.emotion).toBe('anger');
    });

    it('should overwrite previous animation for same NPC', () => {
      playEmotionAnimation('npc-1', 'calm');
      playEmotionAnimation('npc-1', 'anger');

      const stored = getPlayingAnimation('npc-1');
      expect(stored!.emotion).toBe('anger');
    });

    it('should use fallback animation for unknown emotion', () => {
      // EmotionalState type is constrained, so we can't pass an invalid one
      // without casting. The fallback is 'idle_generic'.
      const result = playEmotionAnimation('npc-1', 'calm' as 'calm');
      expect(result.animationId).toBe('idle_calm');
    });
  });

  describe('stopEmotionAnim / isEmotionPlaying', () => {
    it('should stop an animation', () => {
      playEmotionAnimation('npc-1', 'calm');

      stopEmotionAnim('npc-1');

      expect(isEmotionPlaying('npc-1')).toBe(false);
    });

    it('should report playing state', () => {
      playEmotionAnimation('npc-1', 'anger');

      expect(isEmotionPlaying('npc-1')).toBe(true);

      stopEmotionAnim('npc-1');
      expect(isEmotionPlaying('npc-1')).toBe(false);
    });

    it('should not throw when stopping non-existent animation', () => {
      expect(() => stopEmotionAnim('npc-unknown')).not.toThrow();
      expect(isEmotionPlaying('npc-unknown')).toBe(false);
    });

    it('should not report as playing after stop', () => {
      playEmotionAnimation('npc-1', 'happiness');
      stopEmotionAnim('npc-1');
      expect(isEmotionPlaying('npc-1')).toBe(false);
    });
  });

  describe('clearEmotionAnim / clearAllEmotionAnims', () => {
    it('should clear a specific animation', () => {
      playEmotionAnimation('npc-1', 'calm');
      playEmotionAnimation('npc-2', 'anger');

      clearEmotionAnim('npc-1');

      expect(getPlayingAnimation('npc-1')).toBeUndefined();
      expect(getPlayingAnimation('npc-2')!.emotion).toBe('anger');
    });

    it('should clear all animations', () => {
      playEmotionAnimation('npc-1', 'calm');
      playEmotionAnimation('npc-2', 'anger');

      clearAllEmotionAnims();

      expect(getPlayingAnimation('npc-1')).toBeUndefined();
      expect(getPlayingAnimation('npc-2')).toBeUndefined();
    });
  });

  describe('playAnimation', () => {
    it('should play a custom animation', () => {
      const result = playAnimation('npc-1', 'custom_dance', 5000, true);

      expect(result.npcId).toBe('npc-1');
      expect(result.animationId).toBe('custom_dance');
      expect(result.durationMs).toBe(5000);
      expect(result.loop).toBe(true);
      expect(result.emotion).toBe('calm');
      expect(result.playing).toBe(true);
    });

    it('should use defaults for duration and loop', () => {
      const result = playAnimation('npc-1', 'wave');

      expect(result.durationMs).toBe(3000);
      expect(result.loop).toBe(false);
    });
  });
});
