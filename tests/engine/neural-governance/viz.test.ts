/**
 * @file viz.test.ts
 * @description Unit tests for the Governor getSnapshot() and viz panel interface.
 */

import { describe, it, expect } from 'vitest';
import { createGovernor } from '../../../src/engine/core/neural-governance/governance.js';

function makeState(opts?: { resources?: number[]; productionRates?: number[]; population?: number }): import('../../../src/engine/core/neural-governance/types.js').SettlementState {
  return {
    resources: opts?.resources ?? [500, 300, 200, 50],
    productionRates: opts?.productionRates ?? [10, 5, 3, 1],
    population: opts?.population ?? 200,
    housingCapacity: 250,
    workforce: [80, 30, 50, 40],
    buildingCounts: [10, 3, 8, 2],
    threatLevel: 0.2,
    season: 0.5,
    adjacentSettlements: [0.3, 0.1, 0, 0],
    infrastructure: [0.5, 0.4, 0.3, 0.2],
    recentDeltas: [0.02, 0.03, 0, 0],
    totalWorkers: 200,
  };
}

describe('Governor.getSnapshot()', () => {
  it('returns a valid GovernanceSnapshot before updateAll', () => {
    const gov = createGovernor({ seed: 42, settlementCount: 2 });
    const snap = gov.getSnapshot();
    expect(snap.settlementCount).toBe(2);
    expect(snap.tickCount).toBe(0);
    expect(snap.learningEnabled).toBe(true);
    expect(snap.priorities).toEqual([]);
    expect(snap.allocations).toEqual([]); // empty before updateAll
  });

  it('getSnapshot returns priorities after updateAll', () => {
    const gov = createGovernor({ seed: 42, settlementCount: 2 });
    const states = [
      { id: 'alpha', state: makeState({ population: 200 }) },
      { id: 'beta', state: makeState({ population: 150 }) },
    ];

    gov.updateAll(states);
    const snap = gov.getSnapshot();

    expect(snap.priorities.length).toBe(2);
    expect(snap.priorities[0].length).toBe(10);
    expect(snap.priorities[1].length).toBe(10);
    // Priority vectors should sum to ~1 (softmax)
    const sum0 = snap.priorities[0].reduce((a, b) => a + b, 0);
    expect(sum0).toBeCloseTo(1, 5);
  });

  it('getSnapshot returns allocations after updateAll', () => {
    const gov = createGovernor({ seed: 42, settlementCount: 2 });
    gov.updateAll([
      { id: 'a', state: makeState() },
      { id: 'b', state: makeState({ resources: [50, 200, 100, 30] }) },
    ]);

    const snap = gov.getSnapshot();
    expect(snap.allocations).toBeDefined();
    expect(snap.allocations?.length).toBe(2);
    expect(snap.allocations?.[0].total).toBeGreaterThan(0);
  });

  it('getSnapshot returns state vectors', () => {
    const gov = createGovernor({ seed: 42, settlementCount: 1 });
    gov.updateAll([{ id: 'a', state: makeState() }]);

    const snap = gov.getSnapshot();
    expect(snap.stateVectors?.length).toBe(1);
    expect(snap.stateVectors?.[0]?.length).toBe(32); // STATE_SIZE
  });

  it('getSnapshot includes actor info', () => {
    const gov = createGovernor({ seed: 42, settlementCount: 3 });
    const snap = gov.getSnapshot();
    expect(snap.actorInfo?.length).toBe(3);
    expect(snap.actorInfo?.[0]?.paramCount).toBeGreaterThan(1000);
  });

  it('getSnapshot includes avgReward and losses after learning tick', () => {
    const gov = createGovernor({ seed: 42, settlementCount: 2, learningInterval: 2 });
    const states = [
      { id: 'a', state: makeState() },
      { id: 'b', state: makeState({ resources: [50, 200, 100, 30] }) },
    ];

    // Run enough ticks to trigger learning (interval = 2)
    for (let i = 0; i < 5; i++) {
      gov.updateAll(states);
    }

    const snap = gov.getSnapshot();
    // Learning has been triggered, so avgReward and losses should be set from last _learn()
    expect(snap.avgReward).toBeDefined();
    expect(snap.policyLoss).toBeGreaterThanOrEqual(0);
    expect(snap.valueLoss).toBeGreaterThanOrEqual(0);
  });

  it('getSnapshot reflects tick count', () => {
    const gov = createGovernor({ seed: 42, settlementCount: 1 });
    const states = [{ id: 'a', state: makeState() }];

    expect(gov.getSnapshot().tickCount).toBe(0);
    gov.updateAll(states);
    expect(gov.getSnapshot().tickCount).toBe(1);
    gov.updateAll(states);
    expect(gov.getSnapshot().tickCount).toBe(2);
  });

  it('getSnapshot shows learningEnabled = false', () => {
    const gov = createGovernor({ seed: 42, settlementCount: 1, learningEnabled: false });
    const snap = gov.getSnapshot();
    expect(snap.learningEnabled).toBe(false);
    // No learning should happen
    gov.updateAll([{ id: 'a', state: makeState() }]);
    const snap2 = gov.getSnapshot();
    expect(snap2.avgReward).toBeUndefined();
  });
});

describe('VizPanel interface', () => {
  it('VizPanel module exports VizPanel and VizPanelConfig', async () => {
    // Dynamic import to verify module loads and GovernanceSnapshot type resolves
    const mod = await import('../../../src/engine/core/neural-governance/viz/panel.js');
    expect(mod.VizPanel).toBeDefined();
  });

  it('viz/handler module exports toggle functions', async () => {
    const mod = await import('../../../src/engine/core/neural-governance/viz/handler.js');
    expect(mod.registerVizToggle).toBeDefined();
    expect(mod.unregisterVizToggle).toBeDefined();
  });
});
