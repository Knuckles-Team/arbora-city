// GAME-NPC-EMOTIONS-R001 — Set emotion states
import { describe, it, expect, beforeEach } from 'vitest';
import {
  setEmotion,
  getEmotion,
  isEmotional,
  getCurrentEmotion,
  clearEmotion,
  clearAllEmotions,
  setEmotionWithDuration,
  type EmotionConfig,
} from '../../src/npc/emotions/set';

describe('GAME-NPC-EMOTIONS-R001 — Set emotion states', () => {
  beforeEach(() => {
    clearAllEmotions();
  });

  describe('setEmotion', () => {
    it('should set an emotion state for an NPC', () => {
      const result = setEmotion('npc-1', 'calm');

      expect(result.npcId).toBe('npc-1');
      expect(result.state).toBe('calm');
      expect(result.intensity).toBe(1.0);
      expect(result.lastChanged).toBeDefined();
    });

    it('should accept custom intensity', () => {
      const result = setEmotion('npc-1', 'anger', 0.7);

      expect(result.intensity).toBe(0.7);
    });

    it('should throw for invalid intensity', () => {
      expect(() => setEmotion('npc-1', 'calm', 1.5)).toThrow(
        'Invalid emotion intensity',
      );
      expect(() => setEmotion('npc-1', 'calm', -0.1)).toThrow(
        'Invalid emotion intensity',
      );
    });

    it('should update existing emotion', () => {
      setEmotion('npc-1', 'calm', 0.5);
      const updated = setEmotion('npc-1', 'anger', 0.9);

      expect(updated.state).toBe('anger');
      expect(updated.intensity).toBe(0.9);
    });

    it('should store the emotion internally', () => {
      setEmotion('npc-1', 'fear', 0.8);
      const stored = getEmotion('npc-1');

      expect(stored).toBeDefined();
      expect(stored!.state).toBe('fear');
      expect(stored!.intensity).toBe(0.8);
    });
  });

  describe('getEmotion', () => {
    it('should return undefined for unknown NPC', () => {
      expect(getEmotion('npc-unknown')).toBeUndefined();
    });

    it('should return the stored emotion config', () => {
      setEmotion('npc-1', 'happiness', 0.6);
      const config = getEmotion('npc-1');

      expect(config!.npcId).toBe('npc-1');
      expect(config!.state).toBe('happiness');
      expect(config!.intensity).toBe(0.6);
    });
  });

  describe('isEmotional', () => {
    it('should return true for high intensity emotion', () => {
      setEmotion('npc-1', 'anger', 0.8);

      expect(isEmotional('npc-1')).toBe(true);
    });

    it('should return false for low intensity emotion', () => {
      setEmotion('npc-1', 'calm', 0.3);

      expect(isEmotional('npc-1')).toBe(false);
    });

    it('should return false for NPC with no emotion', () => {
      expect(isEmotional('npc-unknown')).toBe(false);
    });

    it('should respect custom minIntensity threshold', () => {
      setEmotion('npc-1', 'calm', 0.6);

      expect(isEmotional('npc-1', 0.5)).toBe(true);
      expect(isEmotional('npc-1', 0.8)).toBe(false);
    });

    it('should return true at exactly the threshold', () => {
      setEmotion('npc-1', 'calm', 0.5);

      expect(isEmotional('npc-1', 0.5)).toBe(true);
    });
  });

  describe('getCurrentEmotion', () => {
    it('should return the current emotion state', () => {
      setEmotion('npc-1', 'alert', 1.0);

      expect(getCurrentEmotion('npc-1')).toBe('alert');
    });

    it('should return null for NPC with no emotion', () => {
      expect(getCurrentEmotion('npc-unknown')).toBeNull();
    });
  });

  describe('clearEmotion / clearAllEmotions', () => {
    it('should clear a specific emotion', () => {
      setEmotion('npc-1', 'calm', 0.5);
      setEmotion('npc-2', 'anger', 0.8);

      clearEmotion('npc-1');

      expect(getEmotion('npc-1')).toBeUndefined();
      expect(getEmotion('npc-2')!.state).toBe('anger');
    });

    it('should clear all emotions', () => {
      setEmotion('npc-1', 'calm', 0.5);
      setEmotion('npc-2', 'anger', 0.8);

      clearAllEmotions();

      expect(getEmotion('npc-1')).toBeUndefined();
      expect(getEmotion('npc-2')).toBeUndefined();
    });
  });

  describe('setEmotionWithDuration', () => {
    it('should set emotion with a duration', () => {
      const config = setEmotionWithDuration('npc-1', 'fear', 0.7, 5000);

      expect(config.state).toBe('fear');
      expect(config.intensity).toBe(0.7);
      expect(config.durationMs).toBe(5000);
    });

    it('should work with zero duration', () => {
      const config = setEmotionWithDuration('npc-1', 'calm', 1.0, 0);

      expect(config.durationMs).toBe(0);
    });
  });
});
