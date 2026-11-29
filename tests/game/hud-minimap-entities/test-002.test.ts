// Test for GAME-HUD-MINIMAP-ENTITIES-R002: Show NPCs on minimap
// GAME-HUD-MINIMAP-ENTITIES-R002

import { showNpcsOnMinimap } from '../../../src/game/hud/minimap/entities/npcs';

describe('GAME-HUD-MINIMAP-ENTITIES-R002: Show NPCs on minimap', () => {
  it('creates NPC entities', () => {
    const entities: any[] = [];
    const npcs = [{ id: 'npc-1', position: { x: 10, y: 10 } }];
    showNpcsOnMinimap(entities, npcs, { x: 0, y: 0 });
    expect(entities.length).toBe(1);
    expect(entities[0].type).toBe('npc');
  });

  it('shows NPCs within range', () => {
    const entities: any[] = [];
    const npcs = [{ id: 'npc-1', position: { x: 50, y: 50 } }];
    showNpcsOnMinimap(entities, npcs, { x: 0, y: 0 }, { visibleRange: 100 });
    expect(entities[0].visible).toBe(true);
  });

  it('hides NPCs out of range', () => {
    const entities: any[] = [];
    const npcs = [{ id: 'npc-1', position: { x: 200, y: 200 } }];
    showNpcsOnMinimap(entities, npcs, { x: 0, y: 0 }, { visibleRange: 100 });
    expect(entities[0].visible).toBe(false);
  });
});
