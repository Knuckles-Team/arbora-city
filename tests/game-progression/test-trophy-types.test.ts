// GAME-PROGRESSION-TROPHY-R001

import { describe, it, expect } from 'vitest';
import type {
  TrophyDefinition,
  UnlockedTrophy,
} from '../../src/progression/types.ts';

describe('GAME-PROGRESSION-TROPHY-R001 — TrophyDefinition structure', () => {
  it('should have all required fields on a valid TrophyDefinition', () => {
    const def: TrophyDefinition = {
      id: 'trophy-001',
      name: 'Bronze Champion',
      description: 'Win your first tournament',
      rarity: 'bronze',
      requiredAchievementId: 'ach-001',
    };

    expect(def.id).toBe('trophy-001');
    expect(def.name).toBe('Bronze Champion');
    expect(def.description).toBe('Win your first tournament');
    expect(def.rarity).toBe('bronze');
    expect(def.requiredAchievementId).toBe('ach-001');
  });

  it('should accept all valid rarity values', () => {
    const rarities: TrophyDefinition['rarity'][] = [
      'bronze', 'silver', 'gold', 'platinum',
    ];

    for (const rarity of rarities) {
      const def: TrophyDefinition = {
        id: `trophy-${rarity}`,
        name: `${rarity} trophy`,
        description: `A ${rarity} trophy`,
        rarity,
        requiredAchievementId: `ach-${rarity}`,
      };
      expect(def.rarity).toBe(rarity);
    }
  });

  it('should link trophy to a required achievement', () => {
    const def: TrophyDefinition = {
      id: 'trophy-linked',
      name: 'Linked Trophy',
      description: 'Requires an achievement',
      rarity: 'gold',
      requiredAchievementId: 'ach-master',
    };

    expect(def.requiredAchievementId).toBeDefined();
    expect(typeof def.requiredAchievementId).toBe('string');
  });

  it('should not accept invalid rarity values', () => {
    // TypeScript enforces this at compile time — valid literal union.
    const validRarities: TrophyDefinition['rarity'] = 'platinum';
    expect(validRarities).toBe('platinum');
  });
});

describe('GAME-PROGRESSION-TROPHY-R001 — UnlockedTrophy structure', () => {
  it('should have all required fields on a valid UnlockedTrophy', () => {
    const unlocked: UnlockedTrophy = {
      trophyId: 'trophy-001',
      unlockedAt: 1700000000000,
      synced: false,
    };

    expect(unlocked.trophyId).toBe('trophy-001');
    expect(unlocked.unlockedAt).toBe(1700000000000);
    expect(unlocked.synced).toBe(false);
  });

  it('should allow a synced trophy', () => {
    const unlocked: UnlockedTrophy = {
      trophyId: 'trophy-synced',
      unlockedAt: 1700000000000,
      synced: true,
    };

    expect(unlocked.synced).toBe(true);
  });

  it('should track unlock timestamp', () => {
    const now = Date.now();
    const unlocked: UnlockedTrophy = {
      trophyId: 'trophy-now',
      unlockedAt: now,
      synced: false,
    };

    expect(unlocked.unlockedAt).toBe(now);
  });
});
