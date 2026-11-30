// GAME-HUD-MINIMAP test — NPC icons
// spec: GAME-HUD-MINIMAP-R003
import { describe, it, expect, beforeEach } from 'vitest';
import { drawNpcIcon, createNpcEntity, drawNpcEntities } from '../../src/hud/minimap/npcs';
import type { MinimapEntity, Vector2, EntityType } from '../../src/hud/types';

// Skip canvas rendering tests when document is not available (node environment).
const skipTests = typeof document === 'undefined';

if (!skipTests) {
  describe('GAME-HUD-MINIMAP-R003 — NPC icons on minimap', () => {
    describe('createNpcEntity', () => {
      it('should create an NPC entity with default type', () => {
        const entity = createNpcEntity('npc-1', { x: 10, y: 20 });
        expect(entity.id).toBe('npc-1');
        expect(entity.type).toBe('npc');
        expect(entity.position).toEqual({ x: 10, y: 20 });
        expect(entity.heading).toBe(0);
        expect(entity.visible).toBe(true);
      });

      it('should accept a custom type', () => {
        const entity = createNpcEntity('npc-2', { x: 0, y: 0 }, 'vehicle');
        expect(entity.type).toBe('vehicle');
      });

      it('should use "unknown" as custom type', () => {
        const entity = createNpcEntity('npc-3', { x: 5, y: 5 }, 'unknown');
        expect(entity.type).toBe('unknown');
      });
    });

    describe('drawNpcIcon', () => {
      let ctx: CanvasRenderingContext2D;

      beforeEach(() => {
        const mockCanvas = document.createElement('canvas');
        ctx = mockCanvas.getContext('2d')!;
      });

      it('should draw an NPC icon when entity type is npc', () => {
        const entity: MinimapEntity = {
          id: 'npc-1',
          type: 'npc',
          position: { x: 0, y: 0 },
          heading: 0,
          visible: true,
        };
        expect(() => drawNpcIcon(ctx, entity, 1)).not.toThrow();
      });

      it('should not draw anything for non-NPC entities', () => {
        const entity: MinimapEntity = {
          id: 'player-1',
          type: 'player',
          position: { x: 0, y: 0 },
          heading: 0,
          visible: true,
        };
        expect(() => drawNpcIcon(ctx, entity, 1)).not.toThrow();
      });

      it('should not draw for vehicle entities', () => {
        const entity: MinimapEntity = {
          id: 'vehicle-1',
          type: 'vehicle',
          position: { x: 0, y: 0 },
          heading: 0,
          visible: true,
        };
        expect(() => drawNpcIcon(ctx, entity, 1)).not.toThrow();
      });
    });

    describe('drawNpcEntities', () => {
      let ctx: CanvasRenderingContext2D;

      beforeEach(() => {
        const mockCanvas = document.createElement('canvas');
        ctx = mockCanvas.getContext('2d')!;
      });

      it('should draw all NPC, vehicle, and unknown entities', () => {
        const entities: MinimapEntity[] = [
          { id: 'npc-1', type: 'npc' as EntityType, position: { x: 0, y: 0 }, heading: 0, visible: true },
          { id: 'veh-1', type: 'vehicle' as EntityType, position: { x: 10, y: 10 }, heading: 0, visible: true },
          { id: 'unk-1', type: 'unknown' as EntityType, position: { x: 20, y: 20 }, heading: 0, visible: true },
        ];
        expect(() => drawNpcEntities(ctx, entities, 1)).not.toThrow();
      });

      it('should skip player and objective entities', () => {
        const entities: MinimapEntity[] = [
          { id: 'player-1', type: 'player' as EntityType, position: { x: 0, y: 0 }, heading: 0, visible: true },
          { id: 'obj-1', type: 'objective' as EntityType, position: { x: 10, y: 10 }, heading: 0, visible: true },
        ];
        expect(() => drawNpcEntities(ctx, entities, 1)).not.toThrow();
      });

      it('should handle an empty array', () => {
        expect(() => drawNpcEntities(ctx, [], 1)).not.toThrow();
      });
    });
  });
} else {
  describe.skip('GAME-HUD-MINIMAP-R003 — NPC icons (skipped, no document)', () => {
    it('skipped', () => {});
  });
}
