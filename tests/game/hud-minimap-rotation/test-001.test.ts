// Test for GAME-HUD-MINIMAP-ROTATION-R001: Toggle north-up mode
// GAME-HUD-MINIMAP-ROTATION-R001

import { toggleNorthUp, getNorthUpHeading, isNorthUpActive } from '../../../src/game/hud/minimap-rotation/northup';

describe('GAME-HUD-MINIMAP-ROTATION-R001: Toggle north-up mode', () => {
  it('toggles north-up mode on', () => {
    const state = { northUp: false } as any;
    const result = toggleNorthUp(state, true);
    expect(result.northUp).toBe(true);
  });

  it('toggles north-up mode off', () => {
    const state = { northUp: true, rotation: 90 } as any;
    const result = toggleNorthUp(state, false);
    expect(result.northUp).toBe(false);
    expect(result.rotation).toBe(90);
  });

  it('returns 0 heading in north-up mode', () => {
    const state = { northUp: true, rotation: 90 } as any;
    const heading = getNorthUpHeading(state, 90);
    expect(heading).toBe(0);
  });

  it('returns player heading when not in north-up mode', () => {
    const state = { northUp: false, rotation: 0 } as any;
    const heading = getNorthUpHeading(state, 45);
    expect(heading).toBe(45);
  });

  it('checks north-up status', () => {
    const state = { northUp: true } as any;
    expect(isNorthUpActive(state)).toBe(true);
  });
});
