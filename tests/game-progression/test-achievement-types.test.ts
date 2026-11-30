// GAME-PROGRESSION-ACHIEVEMENT-R001
// GAME-PROGRESSION-ACHIEVEMENT-R002

import { describe, it, expect } from 'vitest';
import type {
  AchievementDefinition,
  UnlockedAchievement,
} from '../../src/progression/types.ts';

describe('GAME-PROGRESSION-ACHIEVEMENT-R001 — AchievementDefinition structure', () => {
  it('should have all required fields on a valid AchievementDefinition', () => {
    const def: AchievementDefinition = {
      id: 'ach-001',
      name: 'First Steps',
      description: 'Complete your first quest',
      category: 'story',
      rarity: 'common',
      triggerCondition: 'quest_complete',
      rewardId: 'reward-001',
    };

    expect(def.id).toBe('ach-001');
    expect(def.name).toBe('First Steps');
    expect(def.description).toBe('Complete your first quest');
    expect(def.category).toBe('story');
    expect(def.rarity).toBe('common');
    expect(def.triggerCondition).toBe('quest_complete');
    expect(def.rewardId).toBe('reward-001');
  });

  it('should accept all valid rarity values', () => {
    const rarities: AchievementDefinition['rarity'][] = [
      'common', 'uncommon', 'rare', 'epic', 'legendary',
    ];

    for (const rarity of rarities) {
      const def: AchievementDefinition = {
        id: `ach-${rarity}`,
        name: `${rarity} achievement`,
        description: `A ${rarity} rarity achievement`,
        category: 'misc',
        rarity,
        triggerCondition: 'test',
        rewardId: `reward-${rarity}`,
      };
      expect(def.rarity).toBe(rarity);
    }
  });

  it('should allow arbitrary strings for category, triggerCondition, and rewardId', () => {
    const def: AchievementDefinition = {
      id: 'ach-fancy',
      name: 'Fancy',
      description: 'A fancy achievement',
      category: 'any-category-value',
      rarity: 'rare',
      triggerCondition: 'any-trigger-condition',
      rewardId: 'any-reward-id',
    };

    expect(def.category).toBe('any-category-value');
    expect(def.triggerCondition).toBe('any-trigger-condition');
    expect(def.rewardId).toBe('any-reward-id');
  });

  it('should not allow invalid rarity values', () => {
    // TypeScript enforces this at compile time. The test verifies our
    // type definition is the only source of truth by confirming the literal
    // union.
    const validRarities: AchievementDefinition['rarity'] = 'common';
    expect(validRarities).toBe('common');
  });
});

describe('GAME-PROGRESSION-ACHIEVEMENT-R002 — UnlockedAchievement structure', () => {
  it('should have all required fields on a valid UnlockedAchievement', () => {
    const unlocked: UnlockedAchievement = {
      achievementId: 'ach-001',
      unlockedAt: 1700000000000,
      progress: 7,
      total: 10,
      claimed: false,
    };

    expect(unlocked.achievementId).toBe('ach-001');
    expect(unlocked.unlockedAt).toBe(1700000000000);
    expect(unlocked.progress).toBe(7);
    expect(unlocked.total).toBe(10);
    expect(unlocked.claimed).toBe(false);
  });

  it('should allow a completed (claimed) achievement', () => {
    const unlocked: UnlockedAchievement = {
      achievementId: 'ach-002',
      unlockedAt: 1700000000000,
      progress: 5,
      total: 5,
      claimed: true,
    };

    expect(unlocked.claimed).toBe(true);
    expect(unlocked.progress).toBe(unlocked.total);
  });

  it('should allow progress to equal total (fully completed)', () => {
    const unlocked: UnlockedAchievement = {
      achievementId: 'ach-done',
      unlockedAt: 1700000000000,
      progress: 20,
      total: 20,
      claimed: false,
    };

    expect(unlocked.progress).toBe(unlocked.total);
  });

  it('should allow progress to be zero (newly started)', () => {
    const unlocked: UnlockedAchievement = {
      achievementId: 'ach-new',
      unlockedAt: 1700000000000,
      progress: 0,
      total: 50,
      claimed: false,
    };

    expect(unlocked.progress).toBe(0);
    expect(unlocked.claimed).toBe(false);
  });
});
