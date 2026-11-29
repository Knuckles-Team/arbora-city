// Test for GAME-HUD-MINIMAP-ENTITIES-R003: Show vehicles on minimap
// GAME-HUD-MINIMAP-ENTITIES-R003

import { showVehiclesOnMinimap } from '../../../src/game/hud/minimap/entities/vehicles';

describe('GAME-HUD-MINIMAP-ENTITIES-R003: Show vehicles on minimap', () => {
  it('creates vehicle entities', () => {
    const entities: any[] = [];
    const vehicles = [{ id: 'car-1', position: { x: 30, y: 40 }, heading: 45 }];
    showVehiclesOnMinimap(entities, vehicles, { x: 0, y: 0 });
    expect(entities.length).toBe(1);
    expect(entities[0].type).toBe('vehicle');
    expect(entities[0].heading).toBe(45);
  });
});
