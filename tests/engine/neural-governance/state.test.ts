/**
 * @file state.test.ts
 * @description Unit tests for state encoding.
 */

import { describe, it, expect } from 'vitest';
import { encodeState, STATE_SIZE } from '../../../src/engine/core/neural-governance/state.js';
import type { SettlementState } from '../../../src/engine/core/neural-governance/types.js';

describe('state encoding', () => {
  const sampleState: SettlementState = {
    resources: [500, 300, 200, 50],
    productionRates: [10, 5, 3, 1],
    population: 200,
    housingCapacity: 250,
    workforce: [80, 30, 60, 40],
    buildingCounts: [15, 5, 10, 3],
    threatLevel: 0.3,
    season: 0.25, // Summer
    adjacentSettlements: [0.8, 0.2, 0, 0],
    infrastructure: [0.6, 0.4, 0.2, 0.1],
    recentDeltas: [0.05, 0.03, -0.02, 0.0],
    totalWorkers: 210,
  };

  it('produces vector of correct size', () => {
    const v = encodeState(sampleState);
    expect(v.length).toBe(STATE_SIZE);
  });

  it('all values are finite', () => {
    const v = encodeState(sampleState);
    for (let i = 0; i < v.length; i++) {
      expect(Number.isFinite(v[i])).toBe(true);
      expect(Number.isNaN(v[i])).toBe(false);
    }
  });

  it('resources normalize to [0, 1]', () => {
    const v = encodeState(sampleState);
    for (let i = 0; i < 4; i++) {
      expect(v[i]).toBeGreaterThanOrEqual(0);
      expect(v[i]).toBeLessThanOrEqual(1);
    }
  });

  it('population normalizes to [0, 1]', () => {
    const v = encodeState(sampleState);
    expect(v[8]).toBeGreaterThanOrEqual(0);
    expect(v[8]).toBeLessThanOrEqual(1);
  });

  it('threat level normalizes to [0, 1]', () => {
    const v = encodeState(sampleState);
    expect(v[18]).toBeGreaterThanOrEqual(0);
    expect(v[18]).toBeLessThanOrEqual(1);
  });

  it('recent deltas normalize to [-1, 1]', () => {
    const v = encodeState(sampleState);
    for (let i = 0; i < 4; i++) {
      expect(v[28 + i]).toBeGreaterThanOrEqual(-1);
      expect(v[28 + i]).toBeLessThanOrEqual(1);
    }
  });

  it('handles extreme values gracefully', () => {
    const extreme: SettlementState = {
      resources: [10000, 10000, 10000, 10000],
      productionRates: [1000, 1000, 1000, 1000],
      population: 50000,
      housingCapacity: 10,
      workforce: [9999, 9999, 9999, 9999],
      buildingCounts: [100, 100, 100, 100],
      threatLevel: 5,
      season: 100,
      adjacentSettlements: [10, -5, 0, 0],
      infrastructure: [5, 3, 2, 1],
      recentDeltas: [100, -200, 0.5, 0],
      totalWorkers: 10000,
    };
    const v = encodeState(extreme);
    for (let i = 0; i < v.length; i++) {
      expect(Number.isFinite(v[i])).toBe(true);
    }
  });
});
