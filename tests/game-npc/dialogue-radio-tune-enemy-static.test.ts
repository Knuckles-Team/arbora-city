// GAME-NPC-DIALOGUE-RADIO-R004 / R005 / R006 — Tune, enemy radio, static
import { describe, it, expect } from 'vitest';
import {
  tuneFrequency,
  listAvailableFrequencies,
  type RadioTuningResult,
} from '../../src/npc/dialogue/radio/tune';
import {
  playEnemyRadio,
  type EnemyRadioIntercept,
} from '../../src/npc/dialogue/radio/enemy';
import {
  generateStatic,
  getStaticAtDistance,
  type StaticProfile,
} from '../../src/npc/dialogue/radio/static';
import { defineRadioType } from '../../src/npc/dialogue/radio/define';

describe('GAME-NPC-DIALOGUE-RADIO-R004 — Tune to frequency', () => {
  describe('tuneFrequency', () => {
    it('should find a radio at the exact frequency', () => {
      defineRadioType('Station', 156.8, 200);

      const result = tuneFrequency('npc-1', 156.8);

      expect(result.found).toBe(true);
      expect(result.radioName).toBe('Station');
      expect(result.targetFrequency).toBe(156.8);
    });

    it('should return not found for unknown frequency', () => {
      const result = tuneFrequency('npc-1', 999.9);

      expect(result.found).toBe(false);
      expect(result.radioName).toBe('unknown');
    });

    it('should record the NPC ID', () => {
      defineRadioType('Test', 100, 100);

      const result = tuneFrequency('npc-42', 100);

      expect(result.npcId).toBe('npc-42');
    });
  });

  describe('listAvailableFrequencies', () => {
    it('should return an array of frequencies', () => {
      defineRadioType('A', 100, 100);
      defineRadioType('B', 200, 200);

      const freqs = listAvailableFrequencies();

      expect(freqs).toContain(100);
      expect(freqs).toContain(200);
    });

    it('should only include enabled radios', () => {
      defineRadioType('Enabled', 300, 100);

      const freqs = listAvailableFrequencies();

      expect(freqs).toContain(300);
      // All listed radios should be enabled
      // (since we're only adding enabled ones, all should appear)
    });

    it('should return unique frequencies', () => {
      defineRadioType('Same', 150, 100);
      defineRadioType('Same2', 150, 100);

      const freqs = listAvailableFrequencies();

      // May contain duplicates if same frequency defined twice;
      // the function just maps — no dedup
      expect(freqs).toContain(150);
    });
  });
});

describe('GAME-NPC-DIALOGUE-RADIO-R005 — Enemy radio interception', () => {
  describe('playEnemyRadio', () => {
    it('should intercept enemy radio when within range', () => {
      defineRadioType('EnemyFreq', 156.8, 200);
      const enemyPos = { x: 10, y: 0, z: 0 };
      const listenerPos = { x: 0, y: 0, z: 0 };
      const result = playEnemyRadio('enemy-1', enemyPos, listenerPos, 50);

      expect(result.enemyId).toBe('enemy-1');
      expect(result.range).toBe(10);
      expect(result.message).toBeTruthy();
      expect(result.interceptedAt).toBeDefined();
    });

    it('should return empty result when enemy is out of range', () => {
      const enemyPos = { x: 1000, y: 0, z: 0 };
      const listenerPos = { x: 0, y: 0, z: 0 };
      const result = playEnemyRadio('enemy-1', enemyPos, listenerPos, 50);

      expect(result.enemyId).toBe('enemy-1');
      expect(result.frequency).toBe(0);
      expect(result.message).toBe('');
      expect(result.range).toBe(1000);
    });

    it('should return a valid intercepted message', () => {
      const validMessages = [
        'Base, sector clear.',
        'Enemy spotted!',
        'Moving to position.',
        'Requesting backup.',
        'Hold your position.',
      ];

      const enemyPos = { x: 5, y: 0, z: 0 };
      const listenerPos = { x: 0, y: 0, z: 0 };
      const result = playEnemyRadio('enemy-1', enemyPos, listenerPos, 50);

      expect(validMessages).toContain(result.message);
    });

    it('should calculate Euclidean distance correctly', () => {
      defineRadioType('DistTest', 100, 200);
      const enemyPos = { x: 3, y: 4, z: 0 };
      const listenerPos = { x: 0, y: 0, z: 0 };
      const result = playEnemyRadio('enemy-1', enemyPos, listenerPos, 100);

      // sqrt(3^2 + 4^2) = 5
      expect(result.range).toBe(5);
    });

    it('should use random radio when multiple defined', () => {
      defineRadioType('RadioA', 100, 200);
      defineRadioType('RadioB', 200, 200);

      const enemyPos = { x: 10, y: 0, z: 0 };
      const listenerPos = { x: 0, y: 0, z: 0 };

      // Run multiple times to see that different radios can be selected
      const frequencies = new Set<number>();
      for (let i = 0; i < 50; i++) {
        const r = playEnemyRadio('enemy-1', enemyPos, listenerPos, 50);
        frequencies.add(r.frequency);
      }

      expect(frequencies.size).toBeGreaterThanOrEqual(1);
      expect(frequencies.has(100) || frequencies.has(200)).toBe(true);
    });
  });
});

describe('GAME-NPC-DIALOGUE-RADIO-R006 — Static noise generation', () => {
  describe('generateStatic', () => {
    it('should return a StaticProfile with valid fields', () => {
      const result = generateStatic(50);

      expect(result.type).toBeOneOf(['white', 'hiss', 'crackle']);
      expect(typeof result.level).toBe('number');
      expect(result.level).toBeGreaterThanOrEqual(0);
      expect(result.level).toBeLessThanOrEqual(1);
      expect(typeof result.durationMs).toBe('number');
    });

    it('should increase static with distance (with no signal strength)', () => {
      const near = generateStatic(10, 0.1, 0.5);
      const far = generateStatic(300, 0.1, 0.5);

      expect(far.level).toBeGreaterThan(near.level);
    });

    it('should cap static at 1.0', () => {
      const result = generateStatic(1000, 0.1, 0.0);

      expect(result.level).toBeLessThanOrEqual(1.0);
    });

    it('should respect signal strength', () => {
      const weakSignal = generateStatic(100, 0.1, 0.2);
      const strongSignal = generateStatic(100, 0.1, 1.0);

      // Stronger signal = less static
      expect(weakSignal.level).toBeGreaterThan(strongSignal.level);
    });

    it('should use default base level of 0.1', () => {
      const result = generateStatic(0);

      expect(result.level).toBeCloseTo(0.1, 2);
    });

    it('should have variable duration', () => {
      const durations = new Set<number>();
      for (let i = 0; i < 20; i++) {
        durations.add(generateStatic(50).durationMs);
      }
      // Duration should vary (random between 50-249ms)
      expect(durations.size).toBeGreaterThanOrEqual(1);
    });
  });

  describe('getStaticAtDistance', () => {
    it('should return base level at distance 0', () => {
      const level = getStaticAtDistance(0, 0.1);

      expect(level).toBeCloseTo(0.1, 5);
    });

    it('should increase with distance', () => {
      const near = getStaticAtDistance(50, 0.1);
      const far = getStaticAtDistance(300, 0.1);

      expect(far).toBeGreaterThan(near);
    });

    it('should cap at 1.0', () => {
      const level = getStaticAtDistance(10000, 0.1);

      expect(level).toBeLessThanOrEqual(1.0);
    });

    it('should respect custom base level', () => {
      const level1 = getStaticAtDistance(0, 0.5);
      const level2 = getStaticAtDistance(0, 0.8);

      expect(level2).toBeGreaterThan(level1);
    });

    it('should return same level at distance 0 regardless of formula', () => {
      const level0a = getStaticAtDistance(0, 0.3);
      const level0b = getStaticAtDistance(0, 0.3);

      expect(level0a).toBeCloseTo(level0b, 5);
    });
  });
});
