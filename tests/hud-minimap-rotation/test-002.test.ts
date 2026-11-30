// Test for GAME-HUD-MINIMAP-ROTATION-R002: Rotate map by heading
// GAME-HUD-MINIMAP-ROTATION-R002

import { rotateByHeading, getEntityRotation, calculateAngle } from '../../src/hud/minimap-rotation/heading';

describe('GAME-HUD-MINIMAP-ROTATION-R002: Rotate map by heading', () => {
  it('rotates map by heading', () => {
    const state = { rotation: 0, northUp: false, entities: [] } as any;
    const result = rotateByHeading(state, 90);
    expect(result.rotation).toBe(90);
  });

  it('disables north-up when rotating by heading', () => {
    const state = { rotation: 0, northUp: true } as any;
    const result = rotateByHeading(state, 90);
    expect(result.northUp).toBe(false);
  });

  it('calculates entity rotation', () => {
    const angle = getEntityRotation(90, 0, false);
    expect(angle).toBe(90);
  });

  it('returns entity heading in north-up mode', () => {
    const angle = getEntityRotation(45, 90, true);
    expect(angle).toBe(45);
  });

  it('calculates angle between two points', () => {
    const angle = calculateAngle({ x: 0, y: 0 }, { x: 1, y: 0 });
    expect(angle).toBeCloseTo(0, 5); // East = 0 degrees in standard math
  });
});
