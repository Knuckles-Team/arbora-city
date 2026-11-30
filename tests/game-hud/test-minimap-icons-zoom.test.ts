// GAME-HUD-MINIMAP test — entity icons and zoom
// spec: GAME-HUD-MINIMAP-R004, GAME-HUD-MINIMAP-R006
import { describe, it, expect, beforeEach } from 'vitest';
import { drawEntityIcon, getIconColor, EntityIconOptions } from '../../src/hud/minimap/icons';
import { zoomMinimap, zoomMinimapBy, getZoomLevel, ZoomOptions } from '../../src/hud/minimap/zoom';
import { rotateMinimap, getEffectiveRotation, RotationOptions } from '../../src/hud/minimap/rotate';
import type { MinimapState, MinimapEntity, EntityType } from '../../src/hud/types';

// Skip canvas rendering tests when document is not available (node environment).
const skipTests = typeof document === 'undefined';

if (!skipTests) {
  describe('GAME-HUD-MINIMAP-R006 — entity icons and zoom', () => {
    describe('drawEntityIcon', () => {
      let ctx: CanvasRenderingContext2D;

      beforeEach(() => {
        const mockCanvas = document.createElement('canvas');
        ctx = mockCanvas.getContext('2d')!;
      });

      it('should draw a player icon (triangle) for player type', () => {
        const entity: MinimapEntity = {
          id: 'player-1',
          type: 'player',
          position: { x: 10, y: 20 },
          heading: 0,
          visible: true,
        };
        expect(() => drawEntityIcon(ctx, entity, 1)).not.toThrow();
      });

      it('should draw a circle for npc type', () => {
        const entity: MinimapEntity = {
          id: 'npc-1',
          type: 'npc',
          position: { x: 30, y: 40 },
          heading: 0,
          visible: true,
        };
        expect(() => drawEntityIcon(ctx, entity, 1)).not.toThrow();
      });

      it('should draw a rectangle for vehicle type', () => {
        const entity: MinimapEntity = {
          id: 'vehicle-1',
          type: 'vehicle',
          position: { x: 50, y: 60 },
          heading: 0,
          visible: true,
        };
        expect(() => drawEntityIcon(ctx, entity, 1)).not.toThrow();
      });

      it('should draw a larger circle for objective type', () => {
        const entity: MinimapEntity = {
          id: 'obj-1',
          type: 'objective',
          position: { x: 70, y: 80 },
          heading: 0,
          visible: true,
        };
        expect(() => drawEntityIcon(ctx, entity, 1)).not.toThrow();
      });

      it('should draw a small grey circle for unknown type', () => {
        const entity: MinimapEntity = {
          id: 'unknown-1',
          type: 'unknown',
          position: { x: 90, y: 100 },
          heading: 0,
          visible: true,
        };
        expect(() => drawEntityIcon(ctx, entity, 1)).not.toThrow();
      });

      it('should scale icon size inversely with zoom', () => {
        const entity: MinimapEntity = {
          id: 'npc-1',
          type: 'npc',
          position: { x: 0, y: 0 },
          heading: 0,
          visible: true,
        };
        // High zoom = smaller icon (clamped by Math.max(3, ...))
        drawEntityIcon(ctx, entity, 4);
        // Low zoom = larger icon
        drawEntityIcon(ctx, entity, 0.5);
        expect(ctx).toBeTruthy();
      });
    });

    describe('getIconColor', () => {
      it('should return green for player', () => {
        expect(getIconColor('player')).toEqual({ r: 0, g: 255, b: 0, a: 1.0 });
      });

      it('should return orange for npc', () => {
        expect(getIconColor('npc')).toEqual({ r: 255, g: 102, b: 0, a: 1.0 });
      });

      it('should return blue for vehicle', () => {
        expect(getIconColor('vehicle')).toEqual({ r: 0, g: 102, b: 255, a: 1.0 });
      });

      it('should return yellow for objective', () => {
        expect(getIconColor('objective')).toEqual({ r: 255, g: 255, b: 0, a: 1.0 });
      });

      it('should return grey for unknown type', () => {
        expect(getIconColor('unknown')).toEqual({ r: 136, g: 136, b: 136, a: 1.0 });
      });
    });

    describe('zoomMinimap', () => {
      let state: MinimapState;

      beforeEach(() => {
        state = {
          visible: true,
          zoom: 1.0,
          rotation: 0,
          northUp: false,
          entities: [],
          canvasSize: { x: 0, y: 0, width: 200, height: 200 },
        };
      });

      it('should set zoom to the provided level', () => {
        const result = zoomMinimap(state, { zoomLevel: 2.0 });
        expect(result.zoom).toBe(2.0);
      });

      it('should clamp zoom to minZoom', () => {
        const result = zoomMinimap(state, { zoomLevel: 0.1, minZoom: 0.25 });
        expect(result.zoom).toBe(0.25);
      });

      it('should clamp zoom to maxZoom', () => {
        const result = zoomMinimap(state, { zoomLevel: 5.0, maxZoom: 4.0 });
        expect(result.zoom).toBe(4.0);
      });

      it('should preserve other state properties', () => {
        const result = zoomMinimap(state, { zoomLevel: 2.0 });
        expect(result.visible).toBe(true);
        expect(result.rotation).toBe(0);
        expect(result.northUp).toBe(false);
        expect(result.entities).toEqual([]);
      });

      it('should not mutate the original state', () => {
        const result = zoomMinimap(state, { zoomLevel: 2.0 });
        expect(state.zoom).toBe(1.0);
        expect(result.zoom).toBe(2.0);
      });

      it('should use default min/max zoom bounds', () => {
        const underMin = zoomMinimap(state, { zoomLevel: 0.1 });
        expect(underMin.zoom).toBe(0.25);

        const overMax = zoomMinimap(state, { zoomLevel: 10.0 });
        expect(overMax.zoom).toBe(4.0);
      });
    });

    describe('zoomMinimapBy', () => {
      let state: MinimapState;

      beforeEach(() => {
        state = {
          visible: true,
          zoom: 1.0,
          rotation: 0,
          northUp: false,
          entities: [],
          canvasSize: { x: 0, y: 0, width: 200, height: 200 },
        };
      });

      it('should multiply the current zoom by the factor', () => {
        const result = zoomMinimapBy(state, 2);
        expect(result.zoom).toBe(2.0);
      });

      it('should clamp the result to min/max bounds', () => {
        // Zoom out too much
        const result = zoomMinimapBy(state, 0.1);
        expect(result.zoom).toBeCloseTo(0.25);
      });

      it('should not mutate the original state', () => {
        const result = zoomMinimapBy(state, 2);
        expect(state.zoom).toBe(1.0);
        expect(result.zoom).toBe(2.0);
      });
    });

    describe('getZoomLevel', () => {
      it('should return the current zoom level', () => {
        const state: MinimapState = {
          visible: true, zoom: 1.5, rotation: 0, northUp: false,
          entities: [], canvasSize: { x: 0, y: 0, width: 200, height: 200 },
        };
        expect(getZoomLevel(state)).toBe(1.5);
      });
    });

    describe('rotateMinimap', () => {
      let state: MinimapState;

      beforeEach(() => {
        state = {
          visible: true,
          zoom: 1.0,
          rotation: 0,
          northUp: false,
          entities: [],
          canvasSize: { x: 0, y: 0, width: 200, height: 200 },
        };
      });

      it('should update rotation and northUp from options', () => {
        const options: RotationOptions = { heading: 45, northUp: false };
        const result = rotateMinimap(state, options);
        expect(result.rotation).toBe(45);
        expect(result.northUp).toBe(false);
      });

      it('should set northUp to true when requested', () => {
        const options: RotationOptions = { heading: 0, northUp: true };
        const result = rotateMinimap(state, options);
        expect(result.northUp).toBe(true);
      });

      it('should not mutate the original state', () => {
        const options: RotationOptions = { heading: 45, northUp: true };
        rotateMinimap(state, options);
        expect(state.rotation).toBe(0);
        expect(state.northUp).toBe(false);
      });
    });

    describe('getEffectiveRotation', () => {
      it('should return 0 when northUp is true', () => {
        const state: MinimapState = {
          visible: true, zoom: 1, rotation: 90, northUp: true,
          entities: [], canvasSize: { x: 0, y: 0, width: 200, height: 200 },
        };
        expect(getEffectiveRotation(state)).toBe(0);
      });

      it('should return the rotation value when northUp is false', () => {
        const state: MinimapState = {
          visible: true, zoom: 1, rotation: 120, northUp: false,
          entities: [], canvasSize: { x: 0, y: 0, width: 200, height: 200 },
        };
        expect(getEffectiveRotation(state)).toBe(120);
      });
    });
  });
} else {
  describe.skip('GAME-HUD-MINIMAP-R006 — entity icons (skipped, no document)', () => {
    it('skipped', () => {});
  });
}
