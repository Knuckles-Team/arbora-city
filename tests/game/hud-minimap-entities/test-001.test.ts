// Test for GAME-HUD-MINIMAP-ENTITIES-R001: Show player on minimap
// GAME-HUD-MINIMAP-ENTITIES-R001

import { showPlayerOnMinimap, getPlayerMinimapPosition } from '../../../src/game/hud/minimap/entities/player';

describe('GAME-HUD-MINIMAP-ENTITIES-R001: Show player on minimap', () => {
  it('creates a player entity', () => {
    const entities: any[] = [];
    showPlayerOnMinimap(entities, 'player-1', { x: 10, y: 20 }, 0);
    expect(entities.length).toBe(1);
    expect(entities[0].id).toBe('player-1');
    expect(entities[0].type).toBe('player');
  });

  it('updates player position', () => {
    const entities: any[] = [];
    showPlayerOnMinimap(entities, 'player-1', { x: 0, y: 0 }, 0);
    showPlayerOnMinimap(entities, 'player-1', { x: 50, y: 30 }, 90);
    expect(entities[0].position.x).toBe(50);
    expect(entities[0].heading).toBe(90);
  });

  it('calculates minimap position', () => {
    const pos = getPlayerMinimapPosition({ x: 150, y: 150 }, { x: 100, y: 100 }, 2);
    expect(pos.x).toBe(100);
    expect(pos.y).toBe(100);
  });
});
