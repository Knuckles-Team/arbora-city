// Test for CITY-INTERIORS-R009.4: Make room interactive
// CITY-INTERIORS-R009.4

import { makeRoomInteractive, isInteractiveRoomType } from '../../../src/game/buildings/interior-types';

describe('CITY-INTERIORS-R009.4: Make room interactive', () => {
  it('makes a room interactive', () => {
    const config = makeRoomInteractive('office', { interactiveObjects: ['desk', 'computer'] });
    expect(config.type).toBe('office');
    expect(config.interactiveObjects).toContain('desk');
  });

  it('checks if a room type is interactive', () => {
    expect(isInteractiveRoomType('office')).toBe(true);
    expect(isInteractiveRoomType('parking')).toBe(false);
  });
});
