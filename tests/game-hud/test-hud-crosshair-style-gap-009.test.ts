// GAME-HUD-CROSSHAIR-R002 — Crosshair style changes
// GAME-HUD-CROSSHAIR-R003 — Crosshair gap adjustment
// GAME-HUD-CROSSHAIR-R004 — Crosshair hide/show
// GAME-HUD-CROSSHAIR-R005 — Crosshair movement widening
// spec: GAME-HUD-CROSSHAIR-R002, GAME-HUD-CROSSHAIR-R003, GAME-HUD-CROSSHAIR-R004, GAME-HUD-CROSSHAIR-R005
import { describe, it, expect } from 'vitest';
import {
  setCrosshairStyle,
  getAvailableStyles,
  isValidStyle,
  StyleChangeOptions,
} from '../../src/hud/crosshair/style';
import {
  setCrosshairGap,
  getCrosshairGap,
  increaseGap,
  decreaseGap,
  GapOptions,
} from '../../src/hud/crosshair/gap';
import {
  hideCrosshair,
  showCrosshair,
  toggleCrosshairVisibility,
} from '../../src/hud/crosshair/hide';
import {
  adjustCrosshairOnMovement,
  isCrosshairWide,
  MovementOptions,
} from '../../src/hud/crosshair/move';
import { createCrosshairState } from '../../src/hud/crosshair/render';
import type { CrosshairState } from '../../src/hud/types';

// ── GAME-HUD-CROSSHAIR-R002 — Style changes ──────────────────────────

describe('GAME-HUD-CROSSHAIR-R002 — Crosshair style changes', () => {
  let state: CrosshairState;

  beforeEach(() => {
    state = createCrosshairState();
  });

  describe('setCrosshairStyle', () => {
    it('should change style to dots', () => {
      setCrosshairStyle(state, { style: 'dots' });
      expect(state.style).toBe('dots');
    });

    it('should change style to ring', () => {
      setCrosshairStyle(state, { style: 'ring' });
      expect(state.style).toBe('ring');
    });

    it('should change style to dynamic', () => {
      setCrosshairStyle(state, { style: 'dynamic' });
      expect(state.style).toBe('dynamic');
    });

    it('should change style to minimal', () => {
      setCrosshairStyle(state, { style: 'minimal' });
      expect(state.style).toBe('minimal');
    });

    it('should change to classic', () => {
      state.style = 'dots';
      setCrosshairStyle(state, { style: 'classic' });
      expect(state.style).toBe('classic');
    });

    it('should change color when provided', () => {
      setCrosshairStyle(state, {
        style: 'classic',
        color: { r: 255, g: 0, b: 0, a: 1.0 },
      });
      expect(state.style).toBe('classic');
      expect(state.color).toEqual({ r: 255, g: 0, b: 0, a: 1.0 });
    });

    it('should not change color when not provided', () => {
      state.color = { r: 100, g: 100, b: 100, a: 0.5 };
      setCrosshairStyle(state, { style: 'dots' });
      expect(state.color).toEqual({ r: 100, g: 100, b: 100, a: 0.5 });
    });

    it('should change both style and color together', () => {
      setCrosshairStyle(state, {
        style: 'ring',
        color: { r: 0, g: 255, b: 0, a: 1.0 },
      });
      expect(state.style).toBe('ring');
      expect(state.color).toEqual({ r: 0, g: 255, b: 0, a: 1.0 });
    });

    it('should handle semitransparent color', () => {
      setCrosshairStyle(state, {
        style: 'classic',
        color: { r: 255, g: 255, b: 255, a: 0.5 },
      });
      expect(state.color.a).toBe(0.5);
    });

    it('should return the same state reference', () => {
      const result = setCrosshairStyle(state, { style: 'dots' });
      expect(result).toBe(state);
    });

    it('should change from one non-default to another', () => {
      state.style = 'dots';
      state.color = { r: 0, g: 0, b: 255, a: 1.0 };
      setCrosshairStyle(state, {
        style: 'minimal',
        color: { r: 255, g: 255, b: 0, a: 0.8 },
      });
      expect(state.style).toBe('minimal');
      expect(state.color).toEqual({ r: 255, g: 255, b: 0, a: 0.8 });
    });
  });

  describe('getAvailableStyles', () => {
    it('should return five styles', () => {
      const styles = getAvailableStyles();
      expect(styles).toHaveLength(5);
    });

    it('should include all valid styles', () => {
      const styles = getAvailableStyles();
      expect(styles).toContain('classic');
      expect(styles).toContain('dots');
      expect(styles).toContain('ring');
      expect(styles).toContain('dynamic');
      expect(styles).toContain('minimal');
    });

    it('should return a new array each time', () => {
      const a = getAvailableStyles();
      const b = getAvailableStyles();
      expect(a).not.toBe(b);
    });

    it('should return consistent styles', () => {
      const a = getAvailableStyles();
      const b = getAvailableStyles();
      expect(a).toEqual(b);
    });
  });

  describe('isValidStyle', () => {
    it('should return true for classic', () => {
      expect(isValidStyle('classic')).toBe(true);
    });

    it('should return true for dots', () => {
      expect(isValidStyle('dots')).toBe(true);
    });

    it('should return true for ring', () => {
      expect(isValidStyle('ring')).toBe(true);
    });

    it('should return true for dynamic', () => {
      expect(isValidStyle('dynamic')).toBe(true);
    });

    it('should return true for minimal', () => {
      expect(isValidStyle('minimal')).toBe(true);
    });

    it('should return false for invalid style', () => {
      expect(isValidStyle('invalid')).toBe(false);
    });

    it('should return false for empty string', () => {
      expect(isValidStyle('')).toBe(false);
    });

    it('should return false for numeric string', () => {
      expect(isValidStyle('123')).toBe(false);
    });

    it('should be case-sensitive', () => {
      expect(isValidStyle('Classic')).toBe(false);
      expect(isValidStyle('DOTS')).toBe(false);
    });
  });
});

// ── GAME-HUD-CROSSHAIR-R003 — Gap adjustment ─────────────────────────

describe('GAME-HUD-CROSSHAIR-R003 — Crosshair gap adjustment', () => {
  let state: CrosshairState;

  beforeEach(() => {
    state = createCrosshairState();
  });

  describe('setCrosshairGap', () => {
    it('should set gap within range', () => {
      setCrosshairGap(state, { gap: 8 });
      expect(state.gap).toBe(8);
    });

    it('should clamp gap to maximum 20', () => {
      setCrosshairGap(state, { gap: 50 });
      expect(state.gap).toBe(20);
    });

    it('should clamp gap to minimum 0', () => {
      setCrosshairGap(state, { gap: -10 });
      expect(state.gap).toBe(0);
    });

    it('should allow zero gap', () => {
      setCrosshairGap(state, { gap: 0 });
      expect(state.gap).toBe(0);
    });

    it('should allow maximum gap', () => {
      setCrosshairGap(state, { gap: 20 });
      expect(state.gap).toBe(20);
    });

    it('should allow edge values', () => {
      setCrosshairGap(state, { gap: 1 });
      expect(state.gap).toBe(1);
    });

    it('should return the same state reference', () => {
      const result = setCrosshairGap(state, { gap: 10 });
      expect(result).toBe(state);
    });

    it('should override previous gap', () => {
      setCrosshairGap(state, { gap: 10 });
      setCrosshairGap(state, { gap: 5 });
      expect(state.gap).toBe(5);
    });
  });

  describe('getCrosshairGap', () => {
    it('should return current gap', () => {
      state.gap = 8;
      expect(getCrosshairGap(state)).toBe(8);
    });

    it('should return default gap', () => {
      expect(getCrosshairGap(state)).toBe(4);
    });

    it('should return clamped gap', () => {
      setCrosshairGap(state, { gap: 50 });
      expect(getCrosshairGap(state)).toBe(20);
    });
  });

  describe('increaseGap', () => {
    it('should increase gap by delta', () => {
      const result = increaseGap(state, 4);
      expect(state.gap).toBe(8);
      expect(result).toBe(state);
    });

    it('should clamp to maximum after increase', () => {
      setCrosshairGap(state, { gap: 18 });
      increaseGap(state, 5);
      expect(state.gap).toBe(20);
    });

    it('should handle zero delta', () => {
      setCrosshairGap(state, { gap: 5 });
      increaseGap(state, 0);
      expect(state.gap).toBe(5);
    });

    it('should handle increase from zero', () => {
      setCrosshairGap(state, { gap: 0 });
      increaseGap(state, 4);
      expect(state.gap).toBe(4);
    });

    it('should not clamp when below max', () => {
      setCrosshairGap(state, { gap: 5 });
      increaseGap(state, 3);
      expect(state.gap).toBe(8);
    });
  });

  describe('decreaseGap', () => {
    it('should decrease gap by delta', () => {
      setCrosshairGap(state, { gap: 10 });
      const result = decreaseGap(state, 4);
      expect(state.gap).toBe(6);
      expect(result).toBe(state);
    });

    it('should clamp to minimum 0 after decrease', () => {
      setCrosshairGap(state, { gap: 2 });
      decreaseGap(state, 5);
      expect(state.gap).toBe(0);
    });

    it('should handle zero delta', () => {
      setCrosshairGap(state, { gap: 5 });
      decreaseGap(state, 0);
      expect(state.gap).toBe(5);
    });

    it('should not go below zero', () => {
      setCrosshairGap(state, { gap: 0 });
      decreaseGap(state, 4);
      expect(state.gap).toBe(0);
    });

    it('should handle decrease to exact zero', () => {
      setCrosshairGap(state, { gap: 3 });
      decreaseGap(state, 3);
      expect(state.gap).toBe(0);
    });
  });
});

// ── GAME-HUD-CROSSHAIR-R004 — Hide/show ─────────────────────────────

describe('GAME-HUD-CROSSHAIR-R004 — Crosshair hide/show', () => {
  let state: CrosshairState;

  beforeEach(() => {
    state = createCrosshairState();
  });

  describe('hideCrosshair', () => {
    it('should set visible to false', () => {
      hideCrosshair(state);
      expect(state.visible).toBe(false);
    });

    it('should return the same state reference', () => {
      const result = hideCrosshair(state);
      expect(result).toBe(state);
    });

    it('should work when already hidden', () => {
      state.visible = false;
      hideCrosshair(state);
      expect(state.visible).toBe(false);
    });

    it('should not affect other state properties', () => {
      state.style = 'dots';
      state.gap = 8;
      hideCrosshair(state);
      expect(state.style).toBe('dots');
      expect(state.gap).toBe(8);
    });
  });

  describe('showCrosshair', () => {
    it('should set visible to true', () => {
      state.visible = false;
      showCrosshair(state);
      expect(state.visible).toBe(true);
    });

    it('should return the same state reference', () => {
      const result = showCrosshair(state);
      expect(result).toBe(state);
    });

    it('should work when already visible', () => {
      showCrosshair(state);
      expect(state.visible).toBe(true);
    });

    it('should not affect other state properties', () => {
      state.style = 'ring';
      state.gap = 12;
      state.visible = false;
      showCrosshair(state);
      expect(state.style).toBe('ring');
      expect(state.gap).toBe(12);
    });
  });

  describe('toggleCrosshairVisibility', () => {
    it('should hide when visible', () => {
      toggleCrosshairVisibility(state);
      expect(state.visible).toBe(false);
    });

    it('should show when hidden', () => {
      state.visible = false;
      toggleCrosshairVisibility(state);
      expect(state.visible).toBe(true);
    });

    it('should return the same state reference', () => {
      const result = toggleCrosshairVisibility(state);
      expect(result).toBe(state);
    });

    it('should toggle back and forth', () => {
      toggleCrosshairVisibility(state);
      expect(state.visible).toBe(false);
      toggleCrosshairVisibility(state);
      expect(state.visible).toBe(true);
      toggleCrosshairVisibility(state);
      expect(state.visible).toBe(false);
    });

    it('should preserve other state properties', () => {
      state.style = 'classic';
      state.gap = 6;
      toggleCrosshairVisibility(state);
      expect(state.style).toBe('classic');
      expect(state.gap).toBe(6);
    });
  });
});

// ── GAME-HUD-CROSSHAIR-R005 — Movement widening ──────────────────────

describe('GAME-HUD-CROSSHAIR-R005 — Crosshair movement widening', () => {
  let state: CrosshairState;

  beforeEach(() => {
    state = createCrosshairState();
  });

  describe('adjustCrosshairOnMovement', () => {
    it('should widen when moving with sufficient speed', () => {
      const opts: MovementOptions = {
        isMoving: true,
        movementSpeed: 0.5,
        maxWideGap: 12,
      };
      adjustCrosshairOnMovement(state, opts);
      expect(state.isWide).toBe(true);
    });

    it('should not widen when not moving', () => {
      const opts: MovementOptions = {
        isMoving: false,
        movementSpeed: 0.5,
        maxWideGap: 12,
      };
      adjustCrosshairOnMovement(state, opts);
      expect(state.isWide).toBe(false);
    });

    it('should not widen when speed is too low', () => {
      const opts: MovementOptions = {
        isMoving: true,
        movementSpeed: 0.05,
        maxWideGap: 12,
      };
      adjustCrosshairOnMovement(state, opts);
      expect(state.isWide).toBe(false);
    });

    it('should calculate widen amount from speed', () => {
      state.gap = 4;
      const opts: MovementOptions = {
        isMoving: true,
        movementSpeed: 2,
        maxWideGap: 12,
      };
      adjustCrosshairOnMovement(state, opts);
      expect(state.gap).toBe(6);
    });

    it('should clamp widen amount to maxWideGap', () => {
      state.gap = 2;
      const opts: MovementOptions = {
        isMoving: true,
        movementSpeed: 10,
        maxWideGap: 12,
      };
      adjustCrosshairOnMovement(state, opts);
      expect(state.gap).toBe(12);
    });

    it('should stop widening when not moving', () => {
      adjustCrosshairOnMovement(state, {
        isMoving: true,
        movementSpeed: 1,
        maxWideGap: 12,
      });
      expect(state.isWide).toBe(true);

      adjustCrosshairOnMovement(state, {
        isMoving: false,
        movementSpeed: 0,
        maxWideGap: 12,
      });
      expect(state.isWide).toBe(false);
    });

    it('should use default maxWideGap when not specified', () => {
      state.gap = 2;
      const opts: MovementOptions = {
        isMoving: true,
        movementSpeed: 1,
      };
      adjustCrosshairOnMovement(state, opts);
      expect(state.gap).toBe(3);
    });

    it('should use default speed of 0', () => {
      const opts: MovementOptions = {
        isMoving: true,
        maxWideGap: 12,
      };
      adjustCrosshairOnMovement(state, opts);
      expect(state.isWide).toBe(false);
    });

    it('should return the same state reference', () => {
      const opts: MovementOptions = {
        isMoving: true,
        movementSpeed: 0.5,
        maxWideGap: 12,
      };
      const result = adjustCrosshairOnMovement(state, opts);
      expect(result).toBe(state);
    });

    it('should preserve other state properties', () => {
      state.style = 'dots';
      state.gap = 4;
      adjustCrosshairOnMovement(state, {
        isMoving: false,
        movementSpeed: 0,
        maxWideGap: 12,
      });
      expect(state.style).toBe('dots');
      expect(state.gap).toBe(4);
      expect(state.isWide).toBe(false);
    });

    it('should handle exactly threshold speed (0.1)', () => {
      const opts: MovementOptions = {
        isMoving: true,
        movementSpeed: 0.1,
        maxWideGap: 12,
      };
      adjustCrosshairOnMovement(state, opts);
      expect(state.isWide).toBe(false);
    });

    it('should handle just above threshold speed', () => {
      const opts: MovementOptions = {
        isMoving: true,
        movementSpeed: 0.11,
        maxWideGap: 12,
      };
      adjustCrosshairOnMovement(state, opts);
      expect(state.isWide).toBe(true);
    });

    it('should not reduce gap when not moving', () => {
      state.gap = 10;
      adjustCrosshairOnMovement(state, {
        isMoving: false,
        movementSpeed: 0,
        maxWideGap: 12,
      });
      expect(state.gap).toBe(10);
    });
  });

  describe('isCrosshairWide', () => {
    it('should return false when not wide', () => {
      expect(isCrosshairWide(state)).toBe(false);
    });

    it('should return true when wide', () => {
      state.isWide = true;
      expect(isCrosshairWide(state)).toBe(true);
    });

    it('should reflect current state', () => {
      adjustCrosshairOnMovement(state, {
        isMoving: true,
        movementSpeed: 1,
        maxWideGap: 12,
      });
      expect(isCrosshairWide(state)).toBe(true);

      adjustCrosshairOnMovement(state, {
        isMoving: false,
        movementSpeed: 0,
        maxWideGap: 12,
      });
      expect(isCrosshairWide(state)).toBe(false);
    });
  });
});
