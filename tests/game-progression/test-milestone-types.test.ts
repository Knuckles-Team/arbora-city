// GAME-PROGRESSION-MILESTONE-R001
// GAME-PROGRESSION-MILESTONE-R002

import { describe, it, expect } from 'vitest';
import type {
  MilestoneDefinition,
  MilestoneObjective,
  MilestoneProgress,
} from '../../src/progression/types.ts';

describe('GAME-PROGRESSION-MILESTONE-R001 — MilestoneDefinition structure', () => {
  it('should have all required fields on a valid MilestoneDefinition', () => {
    const def: MilestoneDefinition = {
      id: 'milestone-001',
      name: 'First Quest',
      description: 'Complete your first quest',
      objectives: [
        { type: 'quest_complete', target: 1, current: 0, completed: false },
      ],
      rewardId: 'reward-001',
      isDaily: false,
      seasonId: null,
    };

    expect(def.id).toBe('milestone-001');
    expect(def.name).toBe('First Quest');
    expect(def.description).toBe('Complete your first quest');
    expect(def.objectives.length).toBe(1);
    expect(def.rewardId).toBe('reward-001');
    expect(def.isDaily).toBe(false);
    expect(def.seasonId).toBeNull();
  });

  it('should support multiple objectives', () => {
    const def: MilestoneDefinition = {
      id: 'milestone-multi',
      name: 'Multi-Objective',
      description: 'A milestone with multiple objectives',
      objectives: [
        { type: 'kills', target: 10, current: 3, completed: false },
        { type: 'quests', target: 2, current: 1, completed: false },
        { type: 'explore', target: 5, current: 5, completed: true },
      ],
      rewardId: 'reward-multi',
      isDaily: false,
      seasonId: 'season-001',
    };

    expect(def.objectives.length).toBe(3);
    expect(def.seasonId).toBe('season-001');
  });

  it('should support daily milestones', () => {
    const dailyDef: MilestoneDefinition = {
      id: 'daily-001',
      name: 'Daily Login',
      description: 'Log in daily',
      objectives: [
        { type: 'login', target: 1, current: 0, completed: false },
      ],
      rewardId: 'daily-reward',
      isDaily: true,
      seasonId: null,
    };

    expect(dailyDef.isDaily).toBe(true);
    expect(dailyDef.seasonId).toBeNull();
  });
});

describe('GAME-PROGRESSION-MILESTONE-R002 — MilestoneProgress structure', () => {
  it('should have all required fields on a valid MilestoneProgress', () => {
    const progress: MilestoneProgress = {
      milestoneId: 'milestone-001',
      objectives: [
        { type: 'quest_complete', target: 1, current: 1, completed: true },
      ],
      completed: false,
      rewardClaimed: false,
      completedAt: null,
    };

    expect(progress.milestoneId).toBe('milestone-001');
    expect(progress.completed).toBe(false);
    expect(progress.rewardClaimed).toBe(false);
    expect(progress.completedAt).toBeNull();
  });

  it('should support a completed milestone', () => {
    const now = Date.now();
    const progress: MilestoneProgress = {
      milestoneId: 'milestone-done',
      objectives: [
        { type: 'quest_complete', target: 1, current: 1, completed: true },
      ],
      completed: true,
      rewardClaimed: false,
      completedAt: now,
    };

    expect(progress.completed).toBe(true);
    expect(progress.completedAt).toBe(now);
  });

  it('should track reward claim state', () => {
    const progress: MilestoneProgress = {
      milestoneId: 'milestone-rewarded',
      objectives: [
        { type: 'quest_complete', target: 1, current: 1, completed: true },
      ],
      completed: true,
      rewardClaimed: true,
      completedAt: 1700000000000,
    };

    expect(progress.rewardClaimed).toBe(true);
  });

  it('should allow objectives to track progress', () => {
    const progress: MilestoneProgress = {
      milestoneId: 'milestone-progress',
      objectives: [
        { type: 'kills', target: 10, current: 5, completed: false },
      ],
      completed: false,
      rewardClaimed: false,
      completedAt: null,
    };

    const obj = progress.objectives[0];
    expect(obj.type).toBe('kills');
    expect(obj.target).toBe(10);
    expect(obj.current).toBe(5);
    expect(obj.completed).toBe(false);
  });
});
