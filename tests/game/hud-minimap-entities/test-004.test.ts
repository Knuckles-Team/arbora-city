// Test for GAME-HUD-MINIMAP-ENTITIES-R004: Filter minimap entities
// GAME-HUD-MINIMAP-ENTITIES-R004

import { filterMinimapEntities, countByType, getUniqueTypes } from '../../../src/game/hud/minimap/entities/filter';

describe('GAME-HUD-MINIMAP-ENTITIES-R004: Filter minimap entities', () => {
  it('filters by type', () => {
    const entities: any[] = [
      { id: '1', type: 'player', visible: true },
      { id: '2', type: 'npc', visible: true },
      { id: '3', type: 'vehicle', visible: true },
    ];
    const filtered = filterMinimapEntities(entities, { types: ['player'] });
    expect(filtered.length).toBe(1);
    expect(filtered[0].id).toBe('1');
  });

  it('filters out hidden entities', () => {
    const entities: any[] = [
      { id: '1', type: 'player', visible: true },
      { id: '2', type: 'npc', visible: false },
    ];
    const filtered = filterMinimapEntities(entities, {});
    expect(filtered.length).toBe(1);
  });

  it('counts entities by type', () => {
    const entities: any[] = [
      { id: '1', type: 'player' },
      { id: '2', type: 'player' },
      { id: '3', type: 'npc' },
    ];
    expect(countByType(entities, 'player')).toBe(2);
    expect(countByType(entities, 'npc')).toBe(1);
  });

  it('gets unique types', () => {
    const entities: any[] = [
      { id: '1', type: 'player' },
      { id: '2', type: 'npc' },
      { id: '3', type: 'player' },
    ];
    const types = getUniqueTypes(entities);
    expect(types).toContain('player');
    expect(types).toContain('npc');
    expect(types.length).toBe(2);
  });
});
