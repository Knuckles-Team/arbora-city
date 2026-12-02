/**
 * @file nn.test.ts
 * @description Unit tests for the NeuralNetwork class.
 */

import { describe, it, expect } from 'vitest';
import { NeuralNetwork } from '../../../src/engine/core/neural-governance/nn.js';

describe('NeuralNetwork', () => {
  it('creates network with correct layer sizes', () => {
    const nn = new NeuralNetwork({ layerSizes: [3, 5, 2] });
    
    expect(nn.layers.length).toBe(2);
    
    expect(nn.layers[0].outputSize).toBe(5);
    expect(nn.layers[1].outputSize).toBe(2);
  });

  it('forward pass produces valid output', () => {
    const nn = new NeuralNetwork({
      layerSizes: [3, 8, 2],
      activations: ['relu', 'softmax'],
    });
    const input = [0.1, 0.2, 0.3];
    const output = nn.forward(input);
    expect(output.length).toBe(2);
    // Softmax output sums to 1
    let sum = 0;
    for (let i = 0; i < output.length; i++) sum += output[i];
    expect(sum).toBeCloseTo(1, 6);  // float32 rounding
    // No NaN or Infinity
    for (let i = 0; i < output.length; i++) {
      expect(Number.isNaN(output[i])).toBe(false);
      expect(Number.isFinite(output[i])).toBe(true);
    }
  });

  it('forward pass: no NaN with random input', () => {
    const nn = new NeuralNetwork({
      layerSizes: [32, 64, 64, 10],
      activations: ['elu', 'elu', 'softmax'],
    });
    const input = new Float32Array(32);
    for (let i = 0; i < 32; i++) input[i] = (Math.random() * 2 - 1);
    const output = nn.forward(input);
    for (let i = 0; i < output.length; i++) {
      expect(Number.isNaN(output[i])).toBe(false);
      expect(Number.isFinite(output[i])).toBe(true);
    }
  });

  it('seed produces deterministic weights', () => {
    const nn1 = new NeuralNetwork({ layerSizes: [4, 8, 2] });
    nn1.seed(42);
    const nn2 = new NeuralNetwork({ layerSizes: [4, 8, 2] });
    nn2.seed(42);
    // Same seed → same weights
    for (let i = 0; i < nn1.layers.length; i++) {
      for (let j = 0; j < nn1.layers[i].weights.length; j++) {
        expect(nn1.layers[i].weights[j]).toBeCloseTo(nn2.layers[i].weights[j]);
      }
    }
  });

  it('different seeds produce different weights', () => {
    const nn1 = new NeuralNetwork({ layerSizes: [4, 8, 2] });
    nn1.seed(42);
    const nn2 = new NeuralNetwork({ layerSizes: [4, 8, 2] });
    nn2.seed(99);
    let diff = false;
    for (let i = 0; i < nn1.layers.length && !diff; i++) {
      for (let j = 0; j < nn1.layers[i].weights.length && !diff; j++) {
        if (nn1.layers[i].weights[j] !== nn2.layers[i].weights[j]) diff = true;
      }
    }
    expect(diff).toBe(true);
  });

  it('serialize/deserialize roundtrips correctly', () => {
    const nn1 = new NeuralNetwork({ layerSizes: [3, 6, 2], activations: ['relu', 'softmax'] });
    nn1.seed(42);
    const snap = nn1.serialize();
    const nn2 = NeuralNetwork.deserialize(snap);
    
    for (let i = 0; i < nn1.layers.length; i++) {
      for (let j = 0; j < nn1.layers[i].weights.length; j++) {
        expect(nn1.layers[i].weights[j]).toBeCloseTo(nn2.layers[i].weights[j]);
      }
    }
  });

  it('paramCount returns correct number', () => {
    const nn = new NeuralNetwork({ layerSizes: [3, 5, 2] });
    // Layer 0: 5×3 + 5 = 20 params
    // Layer 1: 2×5 + 2 = 12 params
    // Total: 32
    expect(nn.paramCount).toBe(32);
  });

  it('forward passes without error', () => {
    const nn = new NeuralNetwork({ layerSizes: [3, 8, 4, 2], activations: ['relu', 'relu', 'softmax'] });
    const input = new Float32Array([0.1, 0.2, 0.3]);
    const out = nn.forward(input);
    expect(out.length).toBe(2);
    let sum = 0; for (let i = 0; i < out.length; i++) sum += out[i];
    expect(sum).toBeCloseTo(1, 6);
  });

  it('performance: < 1ms for 32→64→64→64→10 forward pass', () => {
    const nn = new NeuralNetwork({
      layerSizes: [32, 64, 64, 64, 10],
      activations: ['elu', 'elu', 'elu', 'softmax'],
    });
    const input = new Float32Array(32);
    for (let i = 0; i < 32; i++) input[i] = (Math.random() * 2 - 1);

    const start = performance.now();
    for (let i = 0; i < 1000; i++) nn.forward(input);
    const elapsed = (performance.now() - start) / 1000; // ms per forward pass
    expect(elapsed).toBeLessThan(1); // < 1ms per forward pass (JS interpretation overhead)
  });
});
