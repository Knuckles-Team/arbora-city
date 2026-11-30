// spec: MAPS-R002
import { describe, it, expect } from 'vitest';
import { openMap, isMapOpen, zoomIn, zoomOut, rotateMap } from '../../../src/items/maps/open.ts';
describe('MAPS-R002', () => {
  it('exports openMap', () => {
    expect(typeof openMap).toBe('function');
  });
  it('exports isMapOpen', () => {
    expect(typeof isMapOpen).toBe('function');
  });
  it('exports zoomIn', () => {
    expect(typeof zoomIn).toBe('function');
  });
  it('exports zoomOut', () => {
    expect(typeof zoomOut).toBe('function');
  });
  it('exports rotateMap', () => {
    expect(typeof rotateMap).toBe('function');
  });
});
