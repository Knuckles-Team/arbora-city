// spec: POSTPIPELINE-R001
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/rendering/post-pipeline/order';
describe('POSTPIPELINE-R001', () => {
  it('exports function definePipelineOrder', () => {
    expect(typeof mod.definePipelineOrder).toBe('function');
  });
  it('function definePipelineOrder is exported', () => {
    expect(typeof mod.definePipelineOrder).toBe('function');
  });
  it('function getDefaultOrder is exported', () => {
    expect(typeof mod.getDefaultOrder).toBe('function');
  });
  it('function getSortedEffects is exported', () => {
    expect(typeof mod.getSortedEffects).toBe('function');
  });
  it('function insertEffect is exported', () => {
    expect(typeof mod.insertEffect).toBe('function');
  });
  it('function removeEffect is exported', () => {
    expect(typeof mod.removeEffect).toBe('function');
  });
  it('function getAvailableEffects is exported', () => {
    expect(typeof mod.getAvailableEffects).toBe('function');
  });
  it('function getEffectAt is exported', () => {
    expect(typeof mod.getEffectAt).toBe('function');
  });
  it('function getEffectCount is exported', () => {
    expect(typeof mod.getEffectCount).toBe('function');
  });
});
