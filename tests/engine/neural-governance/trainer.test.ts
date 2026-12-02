// @ts-nocheck
/**
 * @file trainer.test.ts
 * @description Unit tests for PPO trainer.
 */

import { describe, it, expect } from 'vitest';
import { PPOTrainer } from '../../../src/engine/core/neural-governance/trainer.js';
import { NeuralNetwork } from '../../../src/engine/core/neural-governance/nn.js';
import { encodeState } from '../../../src/engine/core/neural-governance/state.js';
import { Critic } from '../../../src/engine/core/neural-governance/critic.js';
import type { SettlementState } from '../../../src/engine/core/neural-governance/types.js';

const sampleState: SettlementState = {
  resources: [500, 300, 200, 50],
  productionRates: [10, 5, 3, 1],
  population: 200,
  housingCapacity: 250,
  workforce: [80, 30, 60, 40],
  buildingCounts: [15, 5, 10, 3],
  threatLevel: 0.3,
  season: 0.25,
  adjacentSettlements: [0.8, 0.2, 0, 0],
  infrastructure: [0.6, 0.4, 0.2, 0.1],
  recentDeltas: [0.05, 0.03, -0.02, 0.0],
  totalWorkers: 210,
};

describe('PPOTrainer', () => {
  it('starts with empty buffer', () => {
    const trainer = new PPOTrainer();
    const stats = trainer.getStats();
    expect(stats.bufferLength).toBe(0);
  });

  it('does not need update with few transitions', () => {
    const trainer = new PPOTrainer({ rolloutLength: 100 });
    trainer.addTransition({
      state: encodeState(sampleState),
      action: 0,
      logProb: 0,
      reward: 1,
      nextState: encodeState(sampleState),
      value: 0,
      bootstrapValue: 0,
    });
    expect(trainer.needsUpdate()).toBe(false);
  });

  it('needs update when buffer is full', () => {
    const trainer = new PPOTrainer({ rolloutLength: 5 });
    for (let i = 0; i < 5; i++) {
      trainer.addTransition({
        state: encodeState(sampleState),
        action: i % 10,
        logProb: 0,
        reward: i,
        nextState: encodeState(sampleState),
        value: 0,
        bootstrapValue: 0,
      });
    }
    expect(trainer.needsUpdate()).toBe(true);
  });

  it('update returns loss values', () => {
    const trainer = new PPOTrainer({ rolloutLength: 10, epochs: 2 });
    const state = encodeState(sampleState);
    for (let i = 0; i < 10; i++) {
      trainer.addTransition({
        state,
        action: i % 10,
        logProb: Math.log(0.1),
        reward: i * 0.1,
        nextState: state,
        value: i * 0.05,
        bootstrapValue: (i + 1) * 0.05,
      });
    }
    const actor = new NeuralNetwork({ layerSizes: [32, 64, 10], activations: ['elu', 'softmax'] });
    const critic = new Critic();

    const losses = trainer.updateActor(actor, critic.network as any);
    expect(losses.policyLoss).toBeGreaterThanOrEqual(0);
    expect(losses.valueLoss).toBeGreaterThanOrEqual(0);
  });

  it('buffer clears after update', () => {
    const trainer = new PPOTrainer({ rolloutLength: 5, epochs: 1 });
    for (let i = 0; i < 5; i++) {
      trainer.addTransition({
        state: encodeState(sampleState),
        action: 0,
        logProb: 0,
        reward: 1,
        nextState: encodeState(sampleState),
        value: 0,
        bootstrapValue: 0,
      });
    }
    const actor = new NeuralNetwork({ layerSizes: [32, 64, 10], activations: ['elu', 'softmax'] });
    const critic = new Critic();
    trainer.updateActor(actor, critic);
    expect(trainer.getStats().bufferLength).toBe(0);
  });
});
