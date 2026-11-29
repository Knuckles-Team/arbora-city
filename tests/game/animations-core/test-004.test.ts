// GAME-ANIMATIONS-CORE-T1004 — Test: Trigger animation event
// T-1004: Trigger animation event

import { describe, it, expect } from 'vitest';
import {
  registerEvent,
  onEvent,
  offEvent,
  fireEvents,
  playAnimation,
  clearAllStates,
} from '../../../src/game/animations/core/index.js';

describe('T-1004: registerEvent', () => {
  it('should register an event at a frame', () => {
    clearAllStates();
    registerEvent('walk', 0.5, 'footstep_right');
    // Events are registered internally — just verify no error
    expect(() => registerEvent('walk', 0.0, 'muzzle_flash')).not.toThrow();
  });

  it('should accept frame 0', () => {
    expect(() => registerEvent('fire', 0, 'muzzle_flash')).not.toThrow();
  });

  it('should accept frame 1', () => {
    expect(() => registerEvent('reload', 1, 'reload_complete')).not.toThrow();
  });
});

describe('T-1004: onEvent', () => {
  it('should register a global listener', () => {
    clearAllStates();
    let called = false;
    const listener = (_name: string, _frame: number) => { called = true; };
    onEvent(listener);
    // Should not throw
    expect(called).toBe(false);
  });
});

describe('T-1004: fireEvents', () => {
  it('should fire events at or before playhead', () => {
    clearAllStates();
    registerEvent('walk', 0.3, 'footstep');
    registerEvent('walk', 0.7, 'heavy_step');

    playAnimation('char-1', 'walk');

    const firedEvents: string[] = [];
    onEvent((name) => { firedEvents.push(name); });

    fireEvents('char-1', 0.5);
    expect(firedEvents).toContain('footstep');
    expect(firedEvents).not.toContain('heavy_step');

    offEvent((_n, _f) => {});
  });
});
