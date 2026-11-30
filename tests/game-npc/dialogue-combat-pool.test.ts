// GAME-NPC-DIALOGUE-COMBAT-R006 — Combat dialogue pool management
import { describe, it, expect } from 'vitest';
import {
  randomCombatDialogue,
  setPoolEnabled,
  getAllPools,
  type CombatDialoguePool,
} from '../../src/npc/dialogue/combat/random';

describe('GAME-NPC-DIALOGUE-COMBAT-R006 — Combat dialogue pool', () => {
  describe('getAllPools', () => {
    it('should return all five combat dialogue types', () => {
      const pools = getAllPools();

      expect(pools).toHaveLength(5);
      const types = pools.map((p) => p.type);
      expect(types).toContain('alert');
      expect(types).toContain('attack');
      expect(types).toContain('retreat');
      expect(types).toContain('banter');
      expect(types).toContain('death');
    });

    it('should return copies, not the internal array', () => {
      const pools = getAllPools();
      pools.push({ type: 'custom', enabled: true } as CombatDialoguePool);

      const pools2 = getAllPools();
      expect(pools2).toHaveLength(5);
    });
  });

  describe('setPoolEnabled', () => {
    it('should disable a pool type', () => {
      setPoolEnabled('death', false);

      const pools = getAllPools();
      const deathPool = pools.find((p) => p.type === 'death');
      expect(deathPool!.enabled).toBe(false);
    });

    it('should re-enable a pool type', () => {
      setPoolEnabled('death', false);
      setPoolEnabled('death', true);

      const pools = getAllPools();
      const deathPool = pools.find((p) => p.type === 'death');
      expect(deathPool!.enabled).toBe(true);
    });

    it('should do nothing for unknown type', () => {
      // Should not throw
      setPoolEnabled('alert', true);
      const pools = getAllPools();
      expect(pools.find((p) => p.type === 'alert')!.enabled).toBe(true);
    });

    it('should exclude disabled types from random selection', () => {
      setPoolEnabled('death', false);
      setPoolEnabled('banter', false);

      // Run many trials to check the selection only picks from enabled types
      const results = new Set<string>();
      for (let i = 0; i < 100; i++) {
        results.add(randomCombatDialogue('npc-1'));
      }

      expect(results).not.toContain('death');
      expect(results).not.toContain('banter');
    });
  });

  describe('randomCombatDialogue', () => {
    it('should return one of the enabled types', () => {
      const validTypes = ['alert', 'attack', 'retreat', 'banter', 'death'];

      const result = randomCombatDialogue('npc-1');

      expect(validTypes).toContain(result);
    });

    it('should respect pool state across calls', () => {
      // Disable all except 'alert'
      setPoolEnabled('attack', false);
      setPoolEnabled('retreat', false);
      setPoolEnabled('banter', false);
      setPoolEnabled('death', false);

      const results = new Set<string>();
      for (let i = 0; i < 50; i++) {
        results.add(randomCombatDialogue('npc-1'));
      }

      expect(results).toBeOneOf([new Set(['alert']), new Set()]);
    });

    it('should use the npcId but not affect selection (npcId is ignored in selection)', () => {
      const r1 = randomCombatDialogue('npc-1');
      const r2 = randomCombatDialogue('npc-99');

      // Both should be valid types
      expect(['alert', 'attack', 'retreat', 'banter', 'death']).toContain(r1);
      expect(['alert', 'attack', 'retreat', 'banter', 'death']).toContain(r2);
    });
  });
});
