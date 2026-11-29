// GAME-RENDERING-SHADOWS test — Shadow toggle
// Test for GAME-RENDERING-SHADOWS-R008

import { describe, it, expect, beforeEach } from 'vitest';
import { toggleAllShadows, toggleShadowCasting, toggleShadowReceiving, toggleShadowCascades, toggleShadowFiltering, areShadowsEnabled, isCastingEnabled, isReceivingEnabled, getShadowToggleState, resetShadowToggles } from '../../../src/game/rendering/shadows/toggle.js';

describe('GAME-RENDERING-SHADOWS-R008 — Shadow toggle', () => {
  beforeEach(() => {
    resetShadowToggles();
  });

  it('should toggle all shadows', () => {
    expect(areShadowsEnabled()).toBe(true);
    toggleAllShadows(false);
    expect(areShadowsEnabled()).toBe(false);
    toggleAllShadows(true);
    expect(areShadowsEnabled()).toBe(true);
  });

  it('should toggle casting', () => {
    toggleShadowCasting(false);
    expect(isCastingEnabled()).toBe(false);
  });

  it('should toggle receiving', () => {
    toggleShadowReceiving(false);
    expect(isReceivingEnabled()).toBe(false);
  });

  it('should toggle cascades', () => {
    toggleShadowCascades(false);
    const state = getShadowToggleState();
    expect(state.cascadesEnabled).toBe(false);
  });

  it('should toggle filtering', () => {
    toggleShadowFiltering(false);
    const state = getShadowToggleState();
    expect(state.filteringEnabled).toBe(false);
  });

  it('should get full toggle state', () => {
    toggleAllShadows(false);
    toggleShadowCasting(true);
    const state = getShadowToggleState();
    expect(state.enabled).toBe(false);
    expect(state.castEnabled).toBe(true);
  });

  it('should reset toggle state', () => {
    toggleAllShadows(false);
    resetShadowToggles();
    expect(areShadowsEnabled()).toBe(true);
  });
});
