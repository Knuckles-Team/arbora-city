// spec: MAPS-R005
import { describe, it, expect } from 'vitest';
import { showItemOnMap, hidePickedUpItem, listItemIcons } from '../../../src/items/maps/items.ts';
describe('MAPS-R005', () => {
  it('exports showItemOnMap', () => {
    expect(typeof showItemOnMap).toBe('function');
  });
  it('exports hidePickedUpItem', () => {
    expect(typeof hidePickedUpItem).toBe('function');
  });
  it('exports listItemIcons', () => {
    expect(typeof listItemIcons).toBe('function');
  });
});
