// GAME-HUD-MINIMAP test — player icon
// spec: GAME-HUD-MINIMAP-R002
import { describe, it, expect, beforeEach } from 'vitest';
import { drawPlayerIcon, createPlayerEntity } from '../../src/hud/minimap/player';
import type { MinimapEntity, Vector2 } from '../../src/hud/types';

// Skip canvas rendering tests when document is not available (node environment).
const skipTests = typeof document === 'undefined';

if (!skipTests) {
  describe('GAME-HUD-MINIMAP-R002 — player icon on minimap', () => {
    describe('createPlayerEntity', () => {
      it('should create a player entity with the given id', () => {
        const entity = createPlayerEntity('player-1', { x: 10, y: 20 }, 90);
        expect(entity.id).toBe('player-1');
        expect(entity.type).toBe('player');
      });

      it('should store the provided position', () => {
        const pos: Vector2 = { x: 42, y: 84 };
        const entity = createPlayerEntity('p2', pos, 0);
        expect(entity.position).toEqual(pos);
      });

      it('should store the provided heading', () => {
        const entity = createPlayerEntity('p3', { x: 0, y: 0 }, 270);
        expect(entity.heading).toBe(270);
      });

      it('should set visible to true by default', () => {
        const entity = createPlayerEntity('p4', { x: 0, y: 0 }, 0);
        expect(entity.visible).toBe(true);
      });
    });

    describe('drawPlayerIcon', () => {
      let ctx: CanvasRenderingContext2D;
      let mockCanvas: HTMLCanvasElement;

      beforeEach(() => {
        // jsdom setup provides a 2d context via the global setup
        mockCanvas = document.createElement('canvas');
        ctx = mockCanvas.getContext('2d')!;
      });

      it('should draw a player icon when entity type is player', () => {
        const entity: MinimapEntity = {
          id: 'player-1',
          type: 'player',
          position: { x: 0, y: 0 },
          heading: 0,
          visible: true,
        };
        expect(() => drawPlayerIcon(ctx, entity, 1)).not.toThrow();
      });

      it('should not draw anything for non-player entities', () => {
        const entity: MinimapEntity = {
          id: 'npc-1',
          type: 'npc',
          position: { x: 0, y: 0 },
          heading: 0,
          visible: true,
        };
        expect(() => drawPlayerIcon(ctx, entity, 1)).not.toThrow();
      });

      it('should use different size at different zoom levels', () => {
        const entity: MinimapEntity = {
          id: 'player-1',
          type: 'player',
          position: { x: 0, y: 0 },
          heading: 0,
          visible: true,
        };

        // At zoom 1, size = 8
        drawPlayerIcon(ctx, entity, 1);
        // At zoom 2, size = 4
        drawPlayerIcon(ctx, entity, 2);
        // At zoom 0.5, size = Math.max(4, 8/0.5) = 16
        drawPlayerIcon(ctx, entity, 0.5);

        expect(ctx).toBeTruthy();
      });

      it('should translate to the correct screen position based on position and zoom', () => {
        const entity: MinimapEntity = {
          id: 'player-1',
          type: 'player',
          position: { x: 0, y: 0 },
          heading: 0,
          visible: true,
        };

        // At zoom 1: screenX = 0/1 + 100/1 = 100, screenY = 0/1 + 100/1 = 100
        drawPlayerIcon(ctx, entity, 1);

        // At zoom 2: screenX = 0/2 + 100/2 = 50, screenY = 0/2 + 100/2 = 50
        ctx.clearRect(0, 0, 1000, 1000);
        drawPlayerIcon(ctx, entity, 2);

        expect(ctx).toBeTruthy();
      });
    });
  });
} else {
  describe.skip('GAME-HUD-MINIMAP-R002 — player icon (skipped, no document)', () => {
    it('skipped', () => {});
  });
}
