// spec: SHADOWS-R008
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  toggleAllShadows,
  toggleShadowCasting,
  toggleShadowReceiving,
  toggleShadowCascades,
  toggleShadowFiltering,
  areShadowsEnabled,
  isCastingEnabled,
  isReceivingEnabled,
  getShadowToggleState,
  resetShadowToggles,
  ShadowToggleState,
} from '../../src/rendering/shadows/toggle.js';

describe('SHADOWS-R008 — Shadow toggle', () => {
  it('should toggle all shadows on', () => {
    toggleAllShadows(true);
    expect(areShadowsEnabled()).toBe(true);
  });

  it('should toggle all shadows off', () => {
    toggleAllShadows(false);
    expect(areShadowsEnabled()).toBe(false);
    expect(isCastingEnabled()).toBe(false);
    expect(isReceivingEnabled()).toBe(false);
  });

  it('should disable individual casting when all disabled', () => {
    toggleAllShadows(false);
    expect(isCastingEnabled()).toBe(false);
  });

  it('should disable individual receiving when all disabled', () => {
    toggleAllShadows(false);
    expect(isReceivingEnabled()).toBe(false);
  });

  it('should toggle individual casting', () => {
    toggleAllShadows(true);
    toggleShadowCasting(false);
    expect(isCastingEnabled()).toBe(false);
  });

  it('should enable individual casting again', () => {
    toggleAllShadows(true);
    toggleShadowCasting(false);
    toggleShadowCasting(true);
    expect(isCastingEnabled()).toBe(true);
  });

  it('should toggle shadow receiving', () => {
    toggleAllShadows(true);
    toggleShadowReceiving(false);
    expect(isReceivingEnabled()).toBe(false);
  });

  it('should re-enable receiving', () => {
    toggleAllShadows(true);
    toggleShadowReceiving(false);
    toggleShadowReceiving(true);
    expect(isReceivingEnabled()).toBe(true);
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
    const state = getShadowToggleState();
    expect(state.enabled).toBeDefined();
    expect(state.castEnabled).toBeDefined();
    expect(state.receiveEnabled).toBeDefined();
    expect(state.cascadesEnabled).toBeDefined();
    expect(state.filteringEnabled).toBeDefined();
  });

  it('should return a copy of the state', () => {
    const state = getShadowToggleState();
    state.enabled = false;
    expect(areShadowsEnabled()).toBe(true);
  });

  it('should reset to defaults', () => {
    toggleAllShadows(false);
    toggleShadowCascades(false);
    toggleShadowFiltering(false);
    resetShadowToggles();
    expect(areShadowsEnabled()).toBe(true);
    expect(isCastingEnabled()).toBe(true);
    expect(isReceivingEnabled()).toBe(true);
  });

  it('should reset cascades', () => {
    toggleShadowCascades(false);
    resetShadowToggles();
    const state = getShadowToggleState();
    expect(state.cascadesEnabled).toBe(true);
  });

  it('should reset filtering', () => {
    toggleShadowFiltering(false);
    resetShadowToggles();
    const state = getShadowToggleState();
    expect(state.filteringEnabled).toBe(true);
  });

  it('should have all settings enabled by default', () => {
    const state = getShadowToggleState();
    expect(state.enabled).toBe(true);
    expect(state.castEnabled).toBe(true);
    expect(state.receiveEnabled).toBe(true);
    expect(state.cascadesEnabled).toBe(true);
    expect(state.filteringEnabled).toBe(true);
  });
});
