// GAME-RENDERING-POSTPIPELINE test — Pipeline toggle
// Test for GAME-RENDERING-POSTPIPELINE-R003

import { describe, it, expect, beforeEach } from 'vitest';
import { togglePipeline, toggleIndividualToggles, isPipelineEnabled, resetPipelineToggles, getPipelineToggleState } from '../../../src/game/rendering/post-pipeline/toggle.js';

describe('GAME-RENDERING-POSTPIPELINE-R003 — Pipeline toggle', () => {
  beforeEach(() => {
    resetPipelineToggles();
  });

  it('should toggle pipeline on and off', () => {
    expect(isPipelineEnabled()).toBe(true);
    togglePipeline(false);
    expect(isPipelineEnabled()).toBe(false);
    togglePipeline(true);
    expect(isPipelineEnabled()).toBe(true);
  });

  it('should toggle individual toggles', () => {
    toggleIndividualToggles(false);
    const state = getPipelineToggleState();
    expect(state.allowIndividualToggle).toBe(false);
  });

  it('should get toggle state', () => {
    togglePipeline(false);
    toggleIndividualToggles(false);
    const state = getPipelineToggleState();
    expect(state.enabled).toBe(false);
    expect(state.allowIndividualToggle).toBe(false);
  });

  it('should reset toggle state', () => {
    togglePipeline(false);
    toggleIndividualToggles(false);
    resetPipelineToggles();
    expect(isPipelineEnabled()).toBe(true);
  });
});
