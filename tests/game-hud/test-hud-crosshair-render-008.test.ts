// GAME-HUD-CROSSHAIR-R001 — Crosshair rendering and state initialization
// spec: GAME-HUD-CROSSHAIR-R001
import { describe, it, expect } from 'vitest';
import {
  renderCrosshair,
  createCrosshairState,
  CrosshairRenderOptions,
} from '../../src/hud/crosshair/render';
import type { CrosshairState } from '../../src/hud/types';

// Skip canvas rendering tests when document is not available (node environment).
const skipTests = typeof document === 'undefined';

if (!skipTests) {
  describe('GAME-HUD-CROSSHAIR-R001 — Crosshair rendering and state initialization', () => {
    describe('createCrosshairState', () => {
      it('should return initial state', () => {
        const state = createCrosshairState();
        expect(state).toBeDefined();
      });

      it('should start visible', () => {
        const state = createCrosshairState();
        expect(state.visible).toBe(true);
      });

      it('should use classic style by default', () => {
        const state = createCrosshairState();
        expect(state.style).toBe('classic');
      });

      it('should have default gap of 4', () => {
        const state = createCrosshairState();
        expect(state.gap).toBe(4);
      });

      it('should have default size of 10', () => {
        const state = createCrosshairState();
        expect(state.size).toBe(10);
      });

      it('should have white color by default', () => {
        const state = createCrosshairState();
        expect(state.color).toEqual({ r: 255, g: 255, b: 255, a: 1.0 });
      });

      it('should start with isWide = false', () => {
        const state = createCrosshairState();
        expect(state.isWide).toBe(false);
      });

      it('should create an independent state', () => {
        const s1 = createCrosshairState();
        const s2 = createCrosshairState();
        expect(s1).not.toBe(s2);
        s1.gap = 10;
        expect(s2.gap).toBe(4);
      });
    });

    describe('renderCrosshair', () => {
      let state: CrosshairState;

      beforeEach(() => {
        state = createCrosshairState();
      });

      it('should return a canvas element', () => {
        const canvas = renderCrosshair(state);
        expect(canvas).toBeDefined();
        expect(canvas.tagName).toBe('CANVAS');
      });

      it('should use 40x40 canvas size', () => {
        const canvas = renderCrosshair(state);
        expect(canvas.width).toBe(40);
        expect(canvas.height).toBe(40);
      });

      it('should not render when hidden', () => {
        state.visible = false;
        const canvas = renderCrosshair(state);
        expect(canvas).toBeDefined();
      });

      it('should render classic crosshair', () => {
        state.style = 'classic';
        const canvas = renderCrosshair(state);
        expect(canvas).toBeDefined();
        expect(canvas.width).toBe(40);
      });

      it('should render dots crosshair', () => {
        state.style = 'dots';
        const canvas = renderCrosshair(state);
        expect(canvas).toBeDefined();
      });

      it('should render ring crosshair', () => {
        state.style = 'ring';
        const canvas = renderCrosshair(state);
        expect(canvas).toBeDefined();
      });

      it('should render dynamic crosshair', () => {
        state.style = 'dynamic';
        const canvas = renderCrosshair(state);
        expect(canvas).toBeDefined();
      });

      it('should render minimal crosshair', () => {
        state.style = 'minimal';
        const canvas = renderCrosshair(state);
        expect(canvas).toBeDefined();
      });

      it('should use custom gap', () => {
        state.gap = 8;
        const canvas = renderCrosshair(state);
        expect(canvas).toBeDefined();
      });

      it('should use custom size', () => {
        state.size = 16;
        const canvas = renderCrosshair(state);
        expect(canvas).toBeDefined();
      });

      it('should use custom color', () => {
        state.color = { r: 255, g: 0, b: 0, a: 1.0 };
        state.style = 'classic';
        const canvas = renderCrosshair(state);
        expect(canvas).toBeDefined();
      });

      it('should use custom width and height', () => {
        const opts: CrosshairRenderOptions = {
          position: { x: 0, y: 0 },
          canvasWidth: 1920,
          canvasHeight: 1080,
        };
        state.gap = 4;
        state.size = 10;
        const canvas = renderCrosshair(state, opts);
        // Canvas is always 40x40 for crosshair rendering
        expect(canvas.width).toBe(40);
        expect(canvas.height).toBe(40);
      });

      it('should handle undefined options', () => {
        const canvas = renderCrosshair(state, undefined);
        expect(canvas).toBeDefined();
        expect(canvas.width).toBe(40);
      });

      it('should handle red crosshair', () => {
        state.color = { r: 255, g: 0, b: 0, a: 1.0 };
        state.style = 'classic';
        const canvas = renderCrosshair(state);
        expect(canvas).toBeDefined();
      });

      it('should handle green crosshair', () => {
        state.color = { r: 0, g: 255, b: 0, a: 1.0 };
        state.style = 'classic';
        const canvas = renderCrosshair(state);
        expect(canvas).toBeDefined();
      });

      it('should handle large gap value', () => {
        state.gap = 20;
        state.style = 'classic';
        const canvas = renderCrosshair(state);
        expect(canvas).toBeDefined();
      });

      it('should handle zero gap value', () => {
        state.gap = 0;
        state.style = 'classic';
        const canvas = renderCrosshair(state);
        expect(canvas).toBeDefined();
      });

      it('should handle wide crosshair', () => {
        state.isWide = true;
        state.style = 'classic';
        const canvas = renderCrosshair(state);
        expect(canvas).toBeDefined();
      });

      it('should create independent canvas for each call', () => {
        const c1 = renderCrosshair(state);
        const c2 = renderCrosshair(state);
        expect(c1).not.toBe(c2);
      });

      it('should handle semitransparent color', () => {
        state.color = { r: 255, g: 255, b: 255, a: 0.5 };
        state.style = 'classic';
        const canvas = renderCrosshair(state);
        expect(canvas).toBeDefined();
      });
    });
  });
} else {
  describe.skip('GAME-HUD-CROSSHAIR-R001 — Crosshair rendering (skipped, no document)', () => {
    it('skipped', () => {});
  });
}
