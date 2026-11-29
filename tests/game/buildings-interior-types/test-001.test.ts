// Test for GAME-BUILDINGS-INTERIOR-TYPES-R001: Define room types
// GAME-BUILDINGS-INTERIOR-TYPES-R001

import { defineRoomType, getAllRoomTypes, isInteractiveRoomType } from '../../../src/game/buildings/interior-types';

describe('GAME-BUILDINGS-INTERIOR-TYPES-R001: Define room types', () => {
  it('defines an office room type', () => {
    const office = defineRoomType('office');
    expect(office.type).toBe('office');
    expect(office.minSize).toBe(20);
    expect(office.maxSize).toBe(50);
  });

  it('defines a residential room type', () => {
    const residential = defineRoomType('residential');
    expect(residential.type).toBe('residential');
    expect(residential.defaultFurniture).toContain('bed');
  });

  it('returns default for unknown types', () => {
    const unknown = defineRoomType('default' as any);
    expect(unknown.type).toBe('default');
  });

  it('gets all room types', () => {
    const types = getAllRoomTypes();
    expect(types.length).toBeGreaterThan(0);
    expect(types).toContain('office');
    expect(types).toContain('residential');
  });

  it('checks if room type is interactive', () => {
    expect(isInteractiveRoomType('office')).toBe(true);
    expect(isInteractiveRoomType('parking')).toBe(false);
  });
});
