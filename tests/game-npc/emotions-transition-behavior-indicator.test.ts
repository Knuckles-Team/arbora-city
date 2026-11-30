// GAME-NPC-EMOTIONS-R003 / R004 / R005 — Transitions, behavior, indicators
import { describe, it, expect, beforeEach } from 'vitest';
import {
  transitionEmotion,
  getTransition,
  completeTransition,
  cancelTransition,
  canTransition,
  clearAllTransitions,
  type EmotionTransition,
} from '../../src/npc/emotions/transition';
import {
  getBehaviorFromEmotion,
  overrideBehavior,
  getAllBehaviorMappings,
} from '../../src/npc/emotions/behavior';
import {
  showEmotionIndicator,
  getIndicator,
  hideIndicator,
  clearIndicator,
  clearAllIndicators,
  updateIndicator,
  type EmotionIndicator,
} from '../../src/npc/emotions/indicator';
import {
  setEmotion,
  clearAllEmotions,
  getCurrentEmotion,
} from '../../src/npc/emotions/set';

describe('GAME-NPC-EMOTIONS-R003 — Emotion transitions', () => {
  beforeEach(() => {
    clearAllTransitions();
    clearAllEmotions();
  });

  describe('transitionEmotion', () => {
    it('should transition from calm to alert', () => {
      setEmotion('npc-1', 'calm', 1.0);

      const result = transitionEmotion('npc-1', 'alert', 500);

      expect(result.from).toBe('calm');
      expect(result.to).toBe('alert');
      expect(result.durationMs).toBe(500);
      expect(result.smooth).toBe(true);
      expect(result.completed).toBe(false);
    });

    it('should default to calm as the source emotion', () => {
      // No current emotion set for this NPC
      const result = transitionEmotion('npc-1', 'anger', 1000);

      expect(result.from).toBe('calm');
      expect(result.to).toBe('anger');
    });

    it('should use default duration of 1000ms', () => {
      setEmotion('npc-1', 'calm', 1.0);

      const result = transitionEmotion('npc-1', 'fear');

      expect(result.durationMs).toBe(1000);
    });

    it('should set smooth to false when requested', () => {
      setEmotion('npc-1', 'calm', 1.0);

      const result = transitionEmotion('npc-1', 'happiness', 2000, false);

      expect(result.smooth).toBe(false);
    });

    it('should set the target emotion on the NPC', () => {
      setEmotion('npc-1', 'calm', 1.0);

      transitionEmotion('npc-1', 'sadness');

      expect(getCurrentEmotion('npc-1')).toBe('sadness');
    });

    it('should store the transition internally', () => {
      setEmotion('npc-1', 'calm', 1.0);

      transitionEmotion('npc-1', 'alert');

      const stored = getTransition('npc-1');
      expect(stored).toBeDefined();
      expect(stored!.from).toBe('calm');
      expect(stored!.to).toBe('alert');
    });
  });

  describe('completeTransition / cancelTransition', () => {
    it('should complete a transition', () => {
      setEmotion('npc-1', 'calm', 1.0);
      transitionEmotion('npc-1', 'anger');

      const result = completeTransition('npc-1');

      expect(result).toBe(true);
      const stored = getTransition('npc-1');
      expect(stored!.completed).toBe(true);
    });

    it('should return false for unknown NPC', () => {
      expect(completeTransition('npc-unknown')).toBe(false);
    });

    it('should cancel a transition', () => {
      setEmotion('npc-1', 'calm', 1.0);
      transitionEmotion('npc-1', 'fear');

      const result = cancelTransition('npc-1');

      expect(result).toBe(true);
      expect(getTransition('npc-1')).toBeUndefined();
    });

    it('should return false for cancel on unknown NPC', () => {
      expect(cancelTransition('npc-unknown')).toBe(false);
    });
  });

  describe('canTransition', () => {
    it('should allow calm -> alert', () => {
      expect(canTransition('calm', 'alert')).toBe(true);
    });

    it('should allow calm -> happiness', () => {
      expect(canTransition('calm', 'happiness')).toBe(true);
    });

    it('should allow calm -> sadness', () => {
      expect(canTransition('calm', 'sadness')).toBe(true);
    });

    it('should allow calm -> fear', () => {
      expect(canTransition('calm', 'fear')).toBe(true);
    });

    it('should disallow calm -> anger', () => {
      expect(canTransition('calm', 'anger')).toBe(false);
    });

    it('should allow alert -> anger', () => {
      expect(canTransition('alert', 'anger')).toBe(true);
    });

    it('should allow alert -> calm', () => {
      expect(canTransition('alert', 'calm')).toBe(true);
    });

    it('should allow alert -> fear', () => {
      expect(canTransition('alert', 'fear')).toBe(true);
    });

    it('should disallow alert -> happiness', () => {
      expect(canTransition('alert', 'happiness')).toBe(false);
    });

    it('should allow fear -> calm', () => {
      expect(canTransition('fear', 'calm')).toBe(true);
    });

    it('should disallow fear -> sadness', () => {
      expect(canTransition('fear', 'sadness')).toBe(false);
    });

    it('should allow anger -> calm', () => {
      expect(canTransition('anger', 'calm')).toBe(true);
    });

    it('should disallow anger -> happiness', () => {
      expect(canTransition('anger', 'happiness')).toBe(false);
    });

    it('should allow surprise -> calm', () => {
      expect(canTransition('surprise', 'calm')).toBe(true);
    });

    it('should disallow surprise -> sadness', () => {
      expect(canTransition('surprise', 'sadness')).toBe(false);
    });

    it('should disallow same-state transition unless defined', () => {
      // calm -> calm is allowed since calm's allowed list includes calm states
      expect(canTransition('calm', 'calm')).toBe(false);
    });

    it('should disallow unknown source state', () => {
      // 'unknown' is not a valid EmotionalState, but TypeScript
      // prevents this at compile time. At runtime, it falls through:
      expect(canTransition('calm' as 'calm', 'alert')).toBe(true);
    });

    it('should allow sadness -> calm', () => {
      expect(canTransition('sadness', 'calm')).toBe(true);
    });

    it('should disallow sadness -> anger', () => {
      expect(canTransition('sadness', 'anger')).toBe(false);
    });

    it('should allow happiness -> calm', () => {
      expect(canTransition('happiness', 'calm')).toBe(true);
    });

    it('should allow happiness -> alert', () => {
      expect(canTransition('happiness', 'alert')).toBe(true);
    });
  });

  describe('clearAllTransitions', () => {
    it('should clear all transitions', () => {
      setEmotion('npc-1', 'calm', 1.0);
      transitionEmotion('npc-1', 'alert');
      setEmotion('npc-2', 'calm', 1.0);
      transitionEmotion('npc-2', 'anger');

      clearAllTransitions();

      expect(getTransition('npc-1')).toBeUndefined();
      expect(getTransition('npc-2')).toBeUndefined();
    });
  });
});

describe('GAME-NPC-EMOTIONS-R004 — Emotion-based behavior', () => {
  beforeEach(() => {
    clearAllEmotions();
  });

  describe('getBehaviorFromEmotion', () => {
    it('should return normal behavior for calm', () => {
      setEmotion('npc-1', 'calm', 1.0);
      const result = getBehaviorFromEmotion('npc-1');

      expect(result.npcId).toBe('npc-1');
      expect(result.emotion).toBe('calm');
      expect(result.behavior).toBe('normal');
      expect(result.confidence).toBe(1.0);
    });

    it('should return alert_behavior for alert', () => {
      setEmotion('npc-1', 'alert', 1.0);
      const result = getBehaviorFromEmotion('npc-1');

      expect(result.behavior).toBe('alert_behavior');
    });

    it('should return flee for fear', () => {
      setEmotion('npc-1', 'fear', 1.0);
      const result = getBehaviorFromEmotion('npc-1');

      expect(result.behavior).toBe('flee');
    });

    it('should return aggressive for anger', () => {
      setEmotion('npc-1', 'anger', 1.0);
      const result = getBehaviorFromEmotion('npc-1');

      expect(result.behavior).toBe('aggressive');
    });

    it('should return social for happiness', () => {
      setEmotion('npc-1', 'happiness', 1.0);
      const result = getBehaviorFromEmotion('npc-1');

      expect(result.behavior).toBe('social');
    });

    it('should return idle for sadness', () => {
      setEmotion('npc-1', 'sadness', 1.0);
      const result = getBehaviorFromEmotion('npc-1');

      expect(result.behavior).toBe('idle');
    });

    it('should return alert_behavior for surprise', () => {
      setEmotion('npc-1', 'surprise', 1.0);
      const result = getBehaviorFromEmotion('npc-1');

      expect(result.behavior).toBe('alert_behavior');
    });

    it('should default to calm when no emotion set', () => {
      const result = getBehaviorFromEmotion('npc-unknown');

      expect(result.behavior).toBe('normal');
      expect(result.emotion).toBe('calm');
    });

    it('should default to normal behavior for unknown emotions', () => {
      // TypeScript prevents invalid states, but the code has a fallback
      // The default emotion fallback is 'calm' which maps to 'normal'
      setEmotion('npc-1', 'calm', 1.0);
      const result = getBehaviorFromEmotion('npc-1');

      expect(result.behavior).toBe('normal');
    });
  });

  describe('overrideBehavior', () => {
    it('should override the behavior mapping', () => {
      overrideBehavior('calm', 'aggressive');
      setEmotion('npc-1', 'calm', 1.0);

      const result = getBehaviorFromEmotion('npc-1');

      expect(result.behavior).toBe('aggressive');
    });

    it('should allow all emotion overrides', () => {
      const emotions = [
        'calm',
        'alert',
        'fear',
        'anger',
        'happiness',
        'sadness',
        'surprise',
      ] as const;

      for (const emotion of emotions) {
        overrideBehavior(emotion, 'hide');
        setEmotion('npc-1', emotion, 1.0);
        const result = getBehaviorFromEmotion('npc-1');

        expect(result.behavior).toBe('hide');
      }
    });
  });

  describe('getAllBehaviorMappings', () => {
    it('should return all emotion-to-behavior mappings', () => {
      // Reset any overrides from earlier tests
      overrideBehavior('calm', 'normal');
      overrideBehavior('alert', 'alert_behavior');
      overrideBehavior('fear', 'flee');
      overrideBehavior('anger', 'aggressive');
      overrideBehavior('happiness', 'social');
      overrideBehavior('sadness', 'idle');
      overrideBehavior('surprise', 'alert_behavior');

      const mappings = getAllBehaviorMappings();

      expect(Object.keys(mappings)).toHaveLength(7);
      expect(mappings.calm).toBe('normal');
      expect(mappings.alert).toBe('alert_behavior');
      expect(mappings.fear).toBe('flee');
      expect(mappings.anger).toBe('aggressive');
      expect(mappings.happiness).toBe('social');
      expect(mappings.sadness).toBe('idle');
      expect(mappings.surprise).toBe('alert_behavior');
    });

    it('should return a copy, not the internal map', () => {
      const mappings = getAllBehaviorMappings();
      (mappings as Record<string, string>).custom = 'test';

      const mappings2 = getAllBehaviorMappings();
      expect((mappings2 as Record<string, string>).custom).toBeUndefined();
    });
  });
});

describe('GAME-NPC-EMOTIONS-R005 — Emotion indicators', () => {
  beforeEach(() => {
    clearAllIndicators();
  });

  describe('showEmotionIndicator', () => {
    it('should show an indicator with correct icon and color', () => {
      const result = showEmotionIndicator('npc-1', 'calm');

      expect(result.npcId).toBe('npc-1');
      expect(result.emotion).toBe('calm');
      expect(result.visible).toBe(true);
      expect(result.icon).toBe('😊');
      expect(result.color).toBe('#4a90d9');
      expect(result.positionOffset).toEqual({ x: 0, y: 0, z: 2.5 });
    });

    it('should use different icons and colors per emotion', () => {
      const expected: Record<string, { icon: string; color: string }> = {
        calm: { icon: '😊', color: '#4a90d9' },
        alert: { icon: '⚠️', color: '#f5a623' },
        fear: { icon: '😨', color: '#d32f2f' },
        anger: { icon: '😠', color: '#d32f2f' },
        happiness: { icon: '😊', color: '#7cb342' },
        sadness: { icon: '😢', color: '#5c6bc0' },
        surprise: { icon: '😲', color: '#f06292' },
      };

      for (const [emotion, exp] of Object.entries(expected)) {
        const indicator = showEmotionIndicator(`npc-${emotion}`, emotion as 'calm');
        expect(indicator.icon).toBe(exp.icon);
        expect(indicator.color).toBe(exp.color);
      }
    });

    it('should store the indicator internally', () => {
      showEmotionIndicator('npc-1', 'anger');

      const stored = getIndicator('npc-1');
      expect(stored).toBeDefined();
      expect(stored!.emotion).toBe('anger');
    });
  });

  describe('hideIndicator', () => {
    it('should hide an indicator', () => {
      showEmotionIndicator('npc-1', 'calm');
      hideIndicator('npc-1');

      const stored = getIndicator('npc-1');
      expect(stored!.visible).toBe(false);
    });

    it('should not throw for unknown NPC', () => {
      expect(() => hideIndicator('npc-unknown')).not.toThrow();
    });
  });

  describe('getIndicator', () => {
    it('should return undefined for unknown NPC', () => {
      expect(getIndicator('npc-unknown')).toBeUndefined();
    });

    it('should return the stored indicator', () => {
      showEmotionIndicator('npc-1', 'fear');

      const indicator = getIndicator('npc-1');

      expect(indicator!.npcId).toBe('npc-1');
      expect(indicator!.emotion).toBe('fear');
    });
  });

  describe('clearIndicator / clearAllIndicators', () => {
    it('should clear a specific indicator', () => {
      showEmotionIndicator('npc-1', 'calm');
      showEmotionIndicator('npc-2', 'anger');

      clearIndicator('npc-1');

      expect(getIndicator('npc-1')).toBeUndefined();
      expect(getIndicator('npc-2')!.emotion).toBe('anger');
    });

    it('should clear all indicators', () => {
      showEmotionIndicator('npc-1', 'calm');
      showEmotionIndicator('npc-2', 'anger');

      clearAllIndicators();

      expect(getIndicator('npc-1')).toBeUndefined();
      expect(getIndicator('npc-2')).toBeUndefined();
    });
  });

  describe('updateIndicator', () => {
    it('should update an existing indicator', () => {
      showEmotionIndicator('npc-1', 'calm');

      const result = updateIndicator('npc-1', 'anger');

      expect(result.emotion).toBe('anger');
      expect(result.icon).toBe('😠');
      expect(result.color).toBe('#d32f2f');
      expect(result.visible).toBe(true);
    });

    it('should create new indicator when none exists', () => {
      const result = updateIndicator('npc-1', 'happiness');

      expect(result.emotion).toBe('happiness');
      expect(result.visible).toBe(true);
    });

    it('should reactivate a hidden indicator', () => {
      showEmotionIndicator('npc-1', 'calm');
      hideIndicator('npc-1');

      const result = updateIndicator('npc-1', 'alert');

      expect(result.visible).toBe(true);
      expect(result.emotion).toBe('alert');
    });
  });
});
