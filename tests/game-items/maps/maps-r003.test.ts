// spec: MAPS-R003
import { describe, it, expect } from 'vitest';
import { worldToMapCoords, updatePlayerOnMap, isInMapBounds, mapDistance } from '../../../src/items/maps/player.ts';
describe('MAPS-R003', () => {
  it('exports worldToMapCoords', () => {
    expect(typeof worldToMapCoords).toBe('function');
  });
  it('exports updatePlayerOnMap', () => {
    expect(typeof updatePlayerOnMap).toBe('function');
  });
  it('exports isInMapBounds', () => {
    expect(typeof isInMapBounds).toBe('function');
  });
  it('exports mapDistance', () => {
    expect(typeof mapDistance).toBe('function');
  });
});
