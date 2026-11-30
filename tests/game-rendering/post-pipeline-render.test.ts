// spec: POSTPIPELINE-R004
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  registerEffectRenderer,
  renderPipeline,
  getRegisteredEffectCount,
  getRegisteredEffectNames,
  unregisterEffect,
  EffectRenderer,
  PipelineRenderResult,
  RegisteredEffect,
} from '../../src/rendering/post-pipeline/render.js';
import { resetPipelineStore } from '../../src/rendering/post-pipeline/render.js';

describe('POSTPIPELINE-R004 — Pipeline rendering', () => {
  beforeEach(() => { resetPipelineStore(); });
  const sourceBuffer = new Uint8Array([255, 200, 100, 255, 255, 255, 255, 255]);

  it('should register an effect renderer', () => {
    const renderer: EffectRenderer = (buffer) => new Uint8Array(buffer);
    registerEffectRenderer({ name: 'testEffect', render: renderer });
    expect(getRegisteredEffectCount()).toBe(1);
  });

  it('should get registered effect names', () => {
    const renderer: EffectRenderer = (buffer) => new Uint8Array(buffer);
    registerEffectRenderer({ name: 'testEffect', render: renderer });
    const names = getRegisteredEffectNames();
    expect(names).toContain('testEffect');
  });

  it('should render pipeline with no effects registered', () => {
    const result = renderPipeline(sourceBuffer, 2, 2);
    expect(result.buffer).toBeDefined();
    expect(result.renderedEffects).toHaveLength(0);
    expect(result.passCount).toBe(0);
  });

  it('should pass through source when no effects', () => {
    const result = renderPipeline(sourceBuffer, 2, 2);
    expect(result.buffer.length).toBe(sourceBuffer.length);
  });

  it('should call effect renderers when registered', () => {
    const renderCalls: number[] = [];
    const renderer: EffectRenderer = (buffer, intensity, params) => {
      renderCalls.push(intensity);
      return new Uint8Array(buffer);
    };
    registerEffectRenderer({ name: 'bloom', render: renderer });

    const result = renderPipeline(sourceBuffer, 2, 2);
    expect(renderCalls.length).toBeGreaterThan(0);
  });

  it('should track rendered effects', () => {
    const renderer: EffectRenderer = (buffer) => buffer;
    registerEffectRenderer({ name: 'bloom', render: renderer });

    const result = renderPipeline(sourceBuffer, 2, 2);
    expect(result.renderedEffects).toContain('bloom');
  });

  it('should track pass count', () => {
    const renderer: EffectRenderer = (buffer) => buffer;
    registerEffectRenderer({ name: 'bloom', render: renderer });

    const result = renderPipeline(sourceBuffer, 2, 2);
    expect(result.passCount).toBeGreaterThan(0);
  });

  it('should unregister an effect', () => {
    const renderer: EffectRenderer = (buffer) => buffer;
    registerEffectRenderer({ name: 'testEffect', render: renderer });
    expect(getRegisteredEffectCount()).toBe(1);

    expect(unregisterEffect('testEffect')).toBe(true);
    expect(getRegisteredEffectCount()).toBe(0);
  });

  it('should return false for unregistered effect', () => {
    expect(unregisterEffect('nonexistent')).toBe(false);
  });

  it('should handle previous frame buffer', () => {
    const previous = new Uint8Array([128, 128, 128, 255]);
    const result = renderPipeline(sourceBuffer, 2, 2, previous);
    expect(result.buffer).toBeDefined();
  });

  it('should handle mismatched previous buffer', () => {
    const previous = new Uint8Array([1, 2, 3, 4, 5]);
    const result = renderPipeline(sourceBuffer, 2, 2, previous);
    expect(result.buffer.length).toBe(sourceBuffer.length);
  });

  it('should return elapsedMs', () => {
    const result = renderPipeline(sourceBuffer, 2, 2);
    expect(result.elapsedMs).toBeDefined();
  });
});
