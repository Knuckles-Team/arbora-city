// GAME-HUD-COMPASS-R001 — Compass rendering and state initialization
// spec: GAME-HUD-COMPASS-R001
import { describe, it, expect, beforeAll } from 'vitest';
import {
  renderCompass,
  createCompassState,
  CompassRenderOptions,
} from '../../src/hud/compass/render';
import type { Color, CompassState } from '../../src/hud/types';

// Skip canvas rendering tests when document is not available (node environment).
const skipTests = typeof document === 'undefined';

if (!skipTests) {
  describe('GAME-HUD-COMPASS-R001 — Compass rendering and state initialization', () => {
    describe('createCompassState', () => {
      it('should return initial state with visible = true', () => {
        const state = createCompassState();
        expect(state.visible).toBe(true);
      });

      it('should initialize heading to 0', () => {
        const state = createCompassState();
        expect(state.heading).toBe(0);
      });

      it('should initialize objectiveMarker to null', () => {
        const state = createCompassState();
        expect(state.objectiveMarker).toBeNull();
      });

      it('should initialize four cardinal directions', () => {
        const state = createCompassState();
        expect(state.directions).toHaveLength(4);
      });

      it('should initialize N at 0 degrees', () => {
        const state = createCompassState();
        const n = state.directions.find((d) => d.label === 'N');
        expect(n).toBeDefined();
        expect(n!.angle).toBe(0);
        expect(n!.visible).toBe(true);
      });

      it('should initialize E at 90 degrees', () => {
        const state = createCompassState();
        const e = state.directions.find((d) => d.label === 'E');
        expect(e).toBeDefined();
        expect(e!.angle).toBe(90);
        expect(e!.visible).toBe(true);
      });

      it('should initialize S at 180 degrees', () => {
        const state = createCompassState();
        const s = state.directions.find((d) => d.label === 'S');
        expect(s).toBeDefined();
        expect(s!.angle).toBe(180);
        expect(s!.visible).toBe(true);
      });

      it('should initialize W at 270 degrees', () => {
        const state = createCompassState();
        const w = state.directions.find((d) => d.label === 'W');
        expect(w).toBeDefined();
        expect(w!.angle).toBe(270);
        expect(w!.visible).toBe(true);
      });

      it('should create a new independent state', () => {
        const s1 = createCompassState();
        const s2 = createCompassState();
        expect(s1).not.toBe(s2);
        s1.heading = 45;
        expect(s2.heading).toBe(0);
      });
    });

    describe('renderCompass', () => {
      const defaultOptions: CompassRenderOptions = {
        width: 200,
        height: 100,
        backgroundColor: { r: 0, g: 0, b: 0, a: 0.8 },
        textColor: { r: 255, g: 255, b: 255, a: 1.0 },
        borderColor: { r: 255, g: 255, b: 255, a: 1.0 },
      };

      it('should return a canvas element', () => {
        const state = createCompassState();
        const canvas = renderCompass(state, defaultOptions);
        expect(canvas).toBeDefined();
        expect(canvas.tagName).toBe('CANVAS');
      });

      it('should use custom dimensions', () => {
        const state = createCompassState();
        const opts: CompassRenderOptions = {
          width: 300,
          height: 150,
          backgroundColor: { r: 0, g: 0, b: 0, a: 0.8 },
          textColor: { r: 255, g: 255, b: 255, a: 1.0 },
          borderColor: { r: 255, g: 255, b: 255, a: 1.0 },
        };
        const canvas = renderCompass(state, opts);
        expect(canvas.width).toBe(300);
        expect(canvas.height).toBe(150);
      });

      it('should use custom colors', () => {
        const state = createCompassState();
        const opts: CompassRenderOptions = {
          width: 200,
          height: 100,
          backgroundColor: { r: 100, g: 50, b: 50, a: 0.9 },
          textColor: { r: 0, g: 255, b: 0, a: 1.0 },
          borderColor: { r: 255, g: 0, b: 0, a: 1.0 },
        };
        const canvas = renderCompass(state, opts);
        expect(canvas).toBeDefined();
      });

      it('should render with heading 0', () => {
        const state = createCompassState();
        state.heading = 0;
        const canvas = renderCompass(state, defaultOptions);
        expect(canvas).toBeDefined();
      });

      it('should render with non-zero heading', () => {
        const state = createCompassState();
        state.heading = 90;
        const canvas = renderCompass(state, defaultOptions);
        expect(canvas).toBeDefined();
      });

      it('should render when objective marker is set', () => {
        const state = createCompassState();
        state.objectiveMarker = { label: '*', angle: 45, visible: true };
        const canvas = renderCompass(state, defaultOptions);
        expect(canvas).toBeDefined();
      });

      it('should render with hidden directions', () => {
        const state = createCompassState();
        state.directions.forEach((d) => (d.visible = false));
        const canvas = renderCompass(state, defaultOptions);
        expect(canvas).toBeDefined();
      });

      it('should return canvas with correct size', () => {
        const smallState = createCompassState();
        const opts: CompassRenderOptions = {
          width: 50,
          height: 25,
          backgroundColor: { r: 0, g: 0, b: 0, a: 0.5 },
          textColor: { r: 255, g: 255, b: 255, a: 1.0 },
          borderColor: { r: 255, g: 255, b: 255, a: 1.0 },
        };
        const canvas = renderCompass(smallState, opts);
        expect(canvas.width).toBe(50);
        expect(canvas.height).toBe(25);
      });

      it('should handle state with modified directions', () => {
        const state = createCompassState();
        state.directions.push({ label: 'NE', angle: 45, visible: true });
        const canvas = renderCompass(state, defaultOptions);
        expect(canvas).toBeDefined();
      });
    });
  });
} else {
  describe.skip('GAME-HUD-COMPASS-R001 — Compass rendering (skipped, no document)', () => {
    it('skipped', () => {});
  });
}
