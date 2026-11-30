// GAME-PROGRESSION-CHALLENGE-R001
// GAME-PROGRESSION-CHALLENGE-R002

import { describe, it, expect } from 'vitest';
import type {
  ChallengeDefinition,
  ChallengeObjective,
  DailyChallenge,
} from '../../src/progression/types.ts';

describe('GAME-PROGRESSION-CHALLENGE-R001 — ChallengeDefinition structure', () => {
  it('should have all required fields on a valid ChallengeDefinition', () => {
    const now = Date.now();
    const def: ChallengeDefinition = {
      id: 'challenge-001',
      type: 'daily',
      name: 'Daily Slain',
      description: 'Defeat 10 enemies',
      objectives: [
        { type: 'kill', target: 10, current: 0, completed: false },
      ],
      rewardId: 'reward-daily-001',
      expiresAt: now + 86400000,
    };

    expect(def.id).toBe('challenge-001');
    expect(def.type).toBe('daily');
    expect(def.name).toBe('Daily Slain');
    expect(def.description).toBe('Defeat 10 enemies');
    expect(def.objectives.length).toBe(1);
    expect(def.rewardId).toBe('reward-daily-001');
    expect(def.expiresAt).toBe(now + 86400000);
  });

  it('should support seasonal challenges', () => {
    const def: ChallengeDefinition = {
      id: 'challenge-seasonal-001',
      type: 'seasonal',
      name: 'Season 1 Challenge',
      description: 'A seasonal challenge',
      objectives: [
        { type: 'quest', target: 20, current: 0, completed: false },
      ],
      rewardId: 'reward-seasonal',
      expiresAt: Date.now() + 31536000000,
    };

    expect(def.type).toBe('seasonal');
  });

  it('should accept all valid challenge types', () => {
    const validTypes: ChallengeDefinition['type'][] = ['daily', 'seasonal'];
    for (const t of validTypes) {
      const def: ChallengeDefinition = {
        id: `challenge-${t}`,
        type: t,
        name: `${t} challenge`,
        description: `${t} challenge desc`,
        objectives: [],
        rewardId: `reward-${t}`,
        expiresAt: Date.now(),
      };
      expect(def.type).toBe(t);
    }
  });

  it('should support challenges with no objectives', () => {
    const def: ChallengeDefinition = {
      id: 'challenge-empty',
      type: 'daily',
      name: 'No Objectives',
      description: 'A challenge with no objectives',
      objectives: [],
      rewardId: 'reward-empty',
      expiresAt: Date.now() + 86400000,
    };

    expect(def.objectives.length).toBe(0);
  });
});

describe('GAME-PROGRESSION-CHALLENGE-R002 — ChallengeObjective structure', () => {
  it('should have all required fields on a valid ChallengeObjective', () => {
    const obj: ChallengeObjective = {
      type: 'kill',
      target: 5,
      current: 3,
      completed: false,
    };

    expect(obj.type).toBe('kill');
    expect(obj.target).toBe(5);
    expect(obj.current).toBe(3);
    expect(obj.completed).toBe(false);
  });

  it('should allow an objective to be completed', () => {
    const obj: ChallengeObjective = {
      type: 'explore',
      target: 3,
      current: 3,
      completed: true,
    };

    expect(obj.completed).toBe(true);
  });

  it('should allow arbitrary objective types', () => {
    const obj: ChallengeObjective = {
      type: 'any-type',
      target: 1,
      current: 0,
      completed: false,
    };

    expect(obj.type).toBe('any-type');
  });
});

describe('GAME-PROGRESSION-CHALLENGE-R001 — DailyChallenge structure', () => {
  it('should have all required fields on a valid DailyChallenge', () => {
    const now = Date.now();
    const daily: DailyChallenge = {
      id: 'daily-001',
      completed: false,
      rewardClaimed: false,
      objectives: [
        { type: 'kill', target: 10, current: 5, completed: false },
      ],
      expiresAt: now + 86400000,
    };

    expect(daily.id).toBe('daily-001');
    expect(daily.completed).toBe(false);
    expect(daily.rewardClaimed).toBe(false);
    expect(daily.objectives.length).toBe(1);
    expect(daily.expiresAt).toBe(now + 86400000);
  });

  it('should allow a completed daily challenge', () => {
    const daily: DailyChallenge = {
      id: 'daily-done',
      completed: true,
      rewardClaimed: false,
      objectives: [
        { type: 'kill', target: 10, current: 10, completed: true },
      ],
      expiresAt: Date.now() + 86400000,
    };

    expect(daily.completed).toBe(true);
  });

  it('should track reward claim state', () => {
    const daily: DailyChallenge = {
      id: 'daily-claimed',
      completed: true,
      rewardClaimed: true,
      objectives: [],
      expiresAt: Date.now() + 86400000,
    };

    expect(daily.rewardClaimed).toBe(true);
  });
});
