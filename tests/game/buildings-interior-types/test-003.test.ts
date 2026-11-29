// Test for GAME-BUILDINGS-INTERIOR-TYPES-R003: Furnish a room
// GAME-BUILDINGS-INTERIOR-TYPES-R003

import { furnishRoom, getDefaultFurniture } from '../../../src/game/buildings/interior-types';

describe('GAME-BUILDINGS-INTERIOR-TYPES-R003: Furnish a room', () => {
  it('furnishes an office with furniture', () => {
    const furniture = furnishRoom('office', 3);
    expect(furniture.length).toBeGreaterThan(0);
  });

  it('returns empty for non-furnishable type', () => {
    const furniture = furnishRoom('parking', 5);
    expect(furniture).toEqual([]);
  });

  it('gets default furniture for a room type', () => {
    const furniture = getDefaultFurniture('residential');
    expect(furniture).toContain('bed');
    expect(furniture).toContain('wardrobe');
  });
});
