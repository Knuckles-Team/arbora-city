// @ts-nocheck
/**
 * @file priorities.test.ts
 * @description Unit tests for worker allocation.
 */

import { describe, it, expect } from 'vitest';
import { allocateWorkers } from '../../../src/engine/core/neural-governance/priorities.js';
import type { SettlementState } from '../../../src/engine/core/neural-governance/types.js';

describe('worker allocation', () => {
  const baseState: SettlementState = {
    resources: [500, 500, 200, 50],
    productionRates: [10, 5, 3, 1],
    population: 200,
    housingCapacity: 250,
    workforce: [50, 20, 60, 30],
    buildingCounts: [10, 3, 8, 2],
    threatLevel: 0.2,
    season: 0.5,
    adjacentSettlements: [0.3, 0.1, 0, 0],
    infrastructure: [0.4, 0.3, 0.2, 0.1],
    recentDeltas: [0.01, 0.02, 0, 0],
    totalWorkers: 200,
  };

  it('allocates all workers (idle ≥ 0)', () => {
    const priority = new Float32Array([0.2, 0.2, 0.1, 0.15, 0.1, 0.1, 0.05, 0.05, 0.03, 0.02]);
    const alloc = allocateWorkers(priority, baseState);
    expect(alloc.total).toBe(200);
    expect(alloc.foodWorkers + alloc.militaryWorkers + alloc.tradeWorkers +
           alloc.researchWorkers + alloc.constructionWorkers + alloc.explorerWorkers +
           alloc.idleWorkers).toBe(200);
    expect(alloc.idleWorkers).toBeGreaterThanOrEqual(0);
  });

  it('prioritizes food when food priority is high', () => {
    const foodPriority = new Float32Array([0.8, 0.05, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.01]);
    const alloc = allocateWorkers(foodPriority, baseState);
    expect(alloc.foodWorkers).toBeGreaterThan(alloc.militaryWorkers);
    expect(alloc.foodWorkers).toBeGreaterThan(alloc.tradeWorkers);
  });

  it('prioritizes military when threat is high', () => {
    const militaryPriority = new Float32Array([0.1, 0.1, 0.5, 0.05, 0.05, 0.05, 0.05, 0.1, 0.05, 0.05]);
    const highThreat: SettlementState = {
      ...baseState,
      threatLevel: 0.9,
      resources: [300, 400, 100, 20],
    };
    const alloc = allocateWorkers(militaryPriority, highThreat);
    expect(alloc.militaryWorkers).toBeGreaterThan(alloc.foodWorkers);
  });

  it('priority diversity produces different allocations', () => {
    const p1 = new Float32Array([0.3, 0.1, 0.1, 0.2, 0.1, 0.1, 0.05, 0.03, 0.01, 0.01]);
    const p2 = new Float32Array([0.05, 0.2, 0.3, 0.05, 0.2, 0.1, 0.05, 0.02, 0.02, 0.01]);
    const a1 = allocateWorkers(p1, baseState);
    const a2 = allocateWorkers(p2, baseState);
    // Different priorities → different allocations
    expect(a1.foodWorkers).toBeGreaterThan(a2.foodWorkers);
    expect(a2.militaryWorkers).toBeGreaterThan(a1.militaryWorkers);
  });

  it('single priority → all workers to that category', () => {
    // 100% food
    const food = new Float32Array([1, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const alloc = allocateWorkers(food, baseState);
    expect(alloc.foodWorkers).toBe(200);
    expect(alloc.idleWorkers).toBe(0);
  });
});
