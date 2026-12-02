/**
 * @file matrix.test.ts
 * @description Unit tests for the matrix math engine.
 */

import { describe, it, expect } from 'vitest';
import {
  zeros, identity, vec, vecFill,
  matMul, matAdd, matSub, matScale, /* dot, */ matVecMul,
  relu, elu,  reluDerivative, softmax, sigmoid,
  xavierInit, heInit, biasInit,
} from '../../../src/engine/core/neural-governance/matrix.js';

describe('matrix construction', () => {
  it('creates zero matrix', () => {
    const m = zeros(3, 4);
    expect(m.length).toBe(12);
    for (let i = 0; i < m.length; i++) expect(m[i]).toBe(0);
  });

  it('creates identity matrix', () => {
    const m = identity(3);
    expect(m).toEqual(new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]));
  });

  it('creates vector from array', () => {
    expect(vec([1, 2, 3])).toEqual(new Float32Array([1, 2, 3]));
  });

  it('creates filled vector', () => {
    const v = vecFill(5, 4);
    for (let i = 0; i < 4; i++) expect(v[i]).toBe(5);
  });
});

describe('matrix multiplication', () => {
  it('multiplies 2x2 × 2x2', () => {
    const a = new Float32Array([1, 2, 3, 4]); // [1,2; 3,4]
    const b = new Float32Array([5, 6, 7, 8]); // [5,6; 7,8]
    const c = matMul(a, 2, 2, b, 2);
    // [1,2; 3,4] × [5,6; 7,8] = [19,22; 43,50]
    expect(c).toEqual(new Float32Array([19, 22, 43, 50]));
  });

  it('multiplies matrix by vector', () => {
    const a = new Float32Array([1, 2, 3, 4]); // [1,2; 3,4]
    const x = new Float32Array([2, 3]);
    const y = matVecMul(a, 2, 2, x);
    expect(y).toEqual(new Float32Array([8, 18]));
  });
});

describe('element-wise operations', () => {
  it('adds matrices', () => {
    const a = new Float32Array([1, 2, 3, 4]);
    const b = new Float32Array([5, 6, 7, 8]);
    const c = matAdd(a, b);
    expect(c).toEqual(new Float32Array([6, 8, 10, 12]));
  });

  it('subtracts matrices', () => {
    const a = new Float32Array([5, 6, 7, 8]);
    const b = new Float32Array([1, 2, 3, 4]);
    const c = matSub(a, b);
    expect(c).toEqual(new Float32Array([4, 4, 4, 4]));
  });

  it('scales matrix', () => {
    const a = new Float32Array([1, 2, 3, 4]);
    const c = matScale(a, 2);
    expect(c).toEqual(new Float32Array([2, 4, 6, 8]));
  });
});

describe('activation functions', () => {
  it('relu: positive stays, negative → 0', () => {
    const a = new Float32Array([-1, 0, 2, -3, 5]);
    relu(a);
    expect(a).toEqual(new Float32Array([0, 0, 2, 0, 5]));
  });

  it('relu derivative', () => {
    const a = new Float32Array([-1, 0, 2, 5]);
    const d = reluDerivative(a);
    expect(d).toEqual(new Float32Array([0, 0, 1, 1]));  // relu'(0) = 0
  });

  it('elu: positive stays, negative uses exp', () => {
    const a = new Float32Array([-2, 0, 1]);
    elu(a);
    // elu(-2) = 1 * (exp(-2) - 1) = 0.135 - 1 = -0.865
    // elu(0) = 0
    // elu(1) = 1
    expect(Math.abs(a[0] - (-0.8646647167633873))).toBeLessThan(0.001);
    expect(a[1]).toBe(0);
    expect(a[2]).toBe(1);
  });

  it('softmax: sums to 1', () => {
    const a = new Float32Array([1, 2, 3, 4]);
    const s = softmax(a);
    let sum = 0;
    for (let i = 0; i < s.length; i++) sum += s[i];
    expect(sum).toBeCloseTo(1, 6);  // float32 rounding
    // Should be monotonically increasing for sorted input
    for (let i = 1; i < s.length; i++) expect(s[i]).toBeGreaterThan(s[i - 1]);
  });

  it('softmax: uniform input → uniform output', () => {
    const a = new Float32Array([0, 0, 0, 0]);
    const s = softmax(a);
    for (let i = 0; i < s.length; i++) expect(s[i]).toBeCloseTo(0.25, 10);
  });

  it('sigmoid: maps to (0, 1)', () => {
    const a = new Float32Array([-10, -1, 0, 1, 10]);
    const s = sigmoid(a);
    expect(s[0]).toBeCloseTo(0);
    expect(s[2]).toBeCloseTo(0.5);
    expect(s[4]).toBeCloseTo(1);
  });
});

describe('weight initialization', () => {
  it('xavier init: values in range', () => {
    const rng = () => Math.random();
    const w = xavierInit(4, 4, rng);
    for (let i = 0; i < w.length; i++) {
      expect(w[i]).toBeGreaterThanOrEqual(-1);
      expect(w[i]).toBeLessThanOrEqual(1);
    }
  });

  it('he init: reasonable range for ReLU layers', () => {
    const rng = () => Math.random();
    const w = heInit(64, 32, rng);
    for (let i = 0; i < w.length; i++) {
      expect(Math.abs(w[i])).toBeLessThan(2); // Should be well-bounded
    }
  });

  it('bias init: small positive values', () => {
    const rng = () => Math.random();
    const b = biasInit(10, rng);
    for (let i = 0; i < 10; i++) {
      expect(b[i]).toBeCloseTo(0.01, 4);
    }
  });
});
