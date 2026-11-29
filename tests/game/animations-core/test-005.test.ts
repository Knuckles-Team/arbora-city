// GAME-ANIMATIONS-CORE-T1005 — Test: Layer animations
// T-1005: Layer animation on top of another

import { describe, it, expect } from 'vitest';
import {
  playAnimation,
  addLayer,
  setLayerWeight,
  removeLayer,
  getLayers,
  getLayer,
  tickLayers,
  clearLayers,
  setLayerActive,
} from '../../../src/game/animations/core/index.js';

describe('T-1005: addLayer', () => {
  it('should add a layer to a character', () => {
    clearAllStates();
    playAnimation('char-1', 'walk');
    const layer = addLayer('char-1', { name: 'upper', animation: 'aim', weight: 1, loop: false, active: true });
    expect(layer.name).toBe('upper');
    expect(layer.animation).toBe('aim');
  });

  it('should allow multiple layers', () => {
    clearAllStates();
    playAnimation('char-2', 'walk');
    addLayer('char-2', { name: 'head', animation: 'look_around', weight: 1, loop: true, active: true });
    addLayer('char-2', { name: 'hand', animation: 'wave', weight: 1, loop: false, active: true });
    const layers = getLayers('char-2');
    expect(layers).toHaveLength(2);
  });
});

describe('T-1005: setLayerWeight', () => {
  it('should set layer blend weight', () => {
    clearAllStates();
    playAnimation('char-3', 'walk');
    addLayer('char-3', { name: 'blend', animation: 'aim', weight: 1, loop: false, active: true });
    setLayerWeight('char-3', 'blend', 0.5);
    const layer = getLayer('char-3', 'blend');
    expect(layer?.weight).toBe(0.5);
  });

  it('should clamp weight between 0 and 1', () => {
    clearAllStates();
    playAnimation('char-4', 'walk');
    addLayer('char-4', { name: 'w', animation: 'a', weight: 0.5, loop: false, active: true });
    setLayerWeight('char-4', 'w', 2.0);
    const layer = getLayer('char-4', 'w');
    expect(layer?.weight).toBe(1);
  });
});

describe('T-1005: removeLayer', () => {
  it('should remove a layer', () => {
    clearAllStates();
    playAnimation('char-5', 'walk');
    addLayer('char-5', { name: 'top', animation: 'aim', weight: 1, loop: false, active: true });
    removeLayer('char-5', 'top');
    expect(getLayers('char-5')).toHaveLength(0);
  });
});

describe('T-1005: clearLayers', () => {
  it('should remove all layers', () => {
    clearAllStates();
    playAnimation('char-6', 'walk');
    addLayer('char-6', { name: 'l1', animation: 'a', weight: 1, loop: false, active: true });
    addLayer('char-6', { name: 'l2', animation: 'b', weight: 1, loop: false, active: true });
    clearLayers('char-6');
    expect(getLayers('char-6')).toHaveLength(0);
  });
});
