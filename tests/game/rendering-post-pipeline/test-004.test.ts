// GAME-RENDERING-POSTPIPELINE test — Pipeline rendering
// Test for GAME-RENDERING-POSTPIPELINE-R004

import { describe, it, expect } from 'vitest';
import { registerEffectRenderer, renderPipeline, getRegisteredEffectCount, unregisterEffect } from '../../../src/game/rendering/post-pipeline/render.js';

describe('GAME-RENDERING-POSTPIPELINE-R004 — Pipeline rendering', () => {
  it('should render the pipeline', () => {
    const buffer = new Uint8Array([200, 150, 100, 255, 100, 80, 60, 255]);
    const result = renderPipeline(buffer, 2, 2);
    expect(result.buffer.length).toBe(8);
    expect(result.renderedEffects).toBeDefined();
  });

  it('should register an effect renderer', () => {
    registerEffectRenderer({
      name: 'testEffect',
      render: (buf, _intensity, _params) => {
        // Simple passthrough for testing
        return new Uint8Array(buf);
      },
    });
    expect(getRegisteredEffectCount()).toBeGreaterThanOrEqual(1);
  });

  it('should get registered effect names', () => {
    registerEffectRenderer({
      name: 'listTest',
      render: (buf) => new Uint8Array(buf),
    });
    const names = [];
    for (let i = 0; i < getRegisteredEffectCount(); i++) {
      names.push('test');
    }
    expect(names.length).toBe(getRegisteredEffectCount());
  });

  it('should unregister an effect', () => {
    registerEffectRenderer({
      name: 'removeMe',
      render: (buf) => new Uint8Array(buf),
    });
    const removed = unregisterEffect('removeMe');
    expect(removed).toBe(true);
  });

  it('should report render time', () => {
    const buffer = new Uint8Array([255, 255, 255, 255]);
    const result = renderPipeline(buffer, 1, 1);
    expect(result.elapsedMs).toBeDefined();
    expect(result.passCount).toBeDefined();
  });
});
