// spec: POSTPIPELINE-R003
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  togglePipeline,
  toggleIndividualToggles,
  isPipelineEnabled,
  areIndividualTogglesEnabled,
  getPipelineToggleState,
  resetPipelineToggles,
  PipelineToggleState,
} from '../../src/rendering/post-pipeline/toggle.js';

describe('POSTPIPELINE-R003 — Pipeline toggle', () => {
  beforeEach(() => { resetPipelineToggles(); });
  it('should toggle pipeline on', () => {
    togglePipeline(true);
    expect(isPipelineEnabled()).toBe(true);
  });

  it('should toggle pipeline off', () => {
    togglePipeline(false);
    expect(isPipelineEnabled()).toBe(false);
  });

  it('should toggle individual toggles on', () => {
    toggleIndividualToggles(true);
    expect(areIndividualTogglesEnabled()).toBe(true);
  });

  it('should toggle individual toggles off', () => {
    toggleIndividualToggles(false);
    expect(areIndividualTogglesEnabled()).toBe(false);
  });

  it('should get full toggle state', () => {
    const state = getPipelineToggleState();
    expect(state.enabled).toBeDefined();
    expect(state.allowIndividualToggle).toBeDefined();
  });

  it('should return a copy of the state', () => {
    const state = getPipelineToggleState();
    state.enabled = false;
    expect(isPipelineEnabled()).toBe(true);
  });

  it('should reset pipeline toggles', () => {
    togglePipeline(false);
    toggleIndividualToggles(false);
    resetPipelineToggles();
    expect(isPipelineEnabled()).toBe(true);
    expect(areIndividualTogglesEnabled()).toBe(true);
  });

  it('should have default state enabled with individual toggles allowed', () => {
    const state = getPipelineToggleState();
    expect(state.enabled).toBe(true);
    expect(state.allowIndividualToggle).toBe(true);
  });

  it('should allow pipeline on with individual toggles off', () => {
    togglePipeline(true);
    toggleIndividualToggles(false);
    expect(isPipelineEnabled()).toBe(true);
    expect(areIndividualTogglesEnabled()).toBe(false);
  });

  it('should allow pipeline off with individual toggles on', () => {
    togglePipeline(false);
    toggleIndividualToggles(true);
    expect(isPipelineEnabled()).toBe(false);
    expect(areIndividualTogglesEnabled()).toBe(true);
  });
});
