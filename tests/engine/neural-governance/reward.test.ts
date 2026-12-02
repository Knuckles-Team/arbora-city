/**
 * @file reward.test.ts
 * @description Unit tests for reward computation.
 */

import { describe, it, expect } from 'vitest';
import { computeReward } from '../../../src/engine/core/neural-governance/reward.js';
import type { SettlementState } from '../../../src/engine/core/neural-governance/types.js';

const healthyState: SettlementState = {
  resources: [800, 600, 300, 100],
  productionRates: [20, 10, 5, 2],
  population: 200,
  housingCapacity: 250,
  workforce: [80, 30, 60, 30],
  buildingCounts: [20, 8, 12, 5],
  threatLevel: 0.2,
  season: 0.5,
  adjacentSettlements: [0.3, 0.1, 0, 0],
  infrastructure: [0.5, 0.4, 0.3, 0.2],
  recentDeltas: [0.02, 0.03, 0.01, 0.0],
  totalWorkers: 200,
};

describe('reward computation', () => {
  it('gives positive reward to a healthy settlement', () => {
    const reward = computeReward(healthyState);
    expect(reward).toBeGreaterThan(0);
  });

  it('gives negative reward when starving', () => {
    const starving: SettlementState = {
      ...healthyState,
      resources: [10, 500, 200, 50],
      productionRates: [0.5, 10, 5, 2],
      population: 300,
      workforce: [5, 30, 60, 30],
    };
    const reward = computeReward(starving);
    expect(reward).toBeLessThan(computeReward(healthyState)); // starving has lower reward
  });

  it('rewards high workforce utilization', () => {
    const employed: SettlementState = {
      ...healthyState,
      workforce: [80, 30, 60, 30],
      totalWorkers: 200,
    };
    const idle: SettlementState = {
      ...healthyState,
      workforce: [20, 10, 15, 15],
      totalWorkers: 200,
    };
    expect(computeReward(employed)).toBeGreaterThan(computeReward(idle));
  });

  it('rewards building diversity', () => {
    const diverse: SettlementState = {
      ...healthyState,
      buildingCounts: [10, 10, 10, 10],
    };
    const mono: SettlementState = {
      ...healthyState,
      buildingCounts: [40, 0, 0, 0],
    };
    expect(computeReward(diverse)).toBeGreaterThan(computeReward(mono));
  });
});
