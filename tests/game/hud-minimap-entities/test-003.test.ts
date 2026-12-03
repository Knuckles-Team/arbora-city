// Test for CITY-HUD-R015.2: Show vehicles on minimap
// CITY-HUD-R015.2

import { showVehiclesOnMinimap } from '../../../src/game/hud/minimap/entities/vehicles';

describe('CITY-HUD-R015.2: Show vehicles on minimap', () => {
  it('creates vehicle entities', () => {
    const entities: any[] = [];
    const vehicles = [{ id: 'car-1', position: { x: 30, y: 40 }, heading: 45 }];
    showVehiclesOnMinimap(entities, vehicles, { x: 0, y: 0 });
    expect(entities.length).toBe(1);
    expect(entities[0].type).toBe('vehicle');
    expect(entities[0].heading).toBe(45);
  });
});
