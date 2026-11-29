// Test for GAME-HUD-MINIMAP-ROTATION-R003: Animate map rotation
// GAME-HUD-MINIMAP-ROTATION-R003

import { animateMapRotation, updateRotationAnimation } from '../../../src/game/hud/minimap-rotation/animate';

describe('GAME-HUD-MINIMAP-ROTATION-R003: Animate map rotation', () => {
  it('creates a rotation animation', () => {
    const state = { rotation: 0, northUp: false } as any;
    const result = animateMapRotation(state, 90, 300);
    expect(result.animation.active).toBe(true);
    expect(result.animation.from).toBe(0);
    expect(result.animation.to).toBe(90);
    expect(result.animation.duration).toBe(300);
  });

  it('updates rotation animation progress', () => {
    const animation = { from: 0, to: 90, duration: 300, startTime: Date.now(), active: true };
    const result = updateRotationAnimation(animation, Date.now() + 150);
    expect(result.progress).toBeCloseTo(0.5);
    expect(result.active).toBe(true);
  });

  it('marks animation as inactive when complete', () => {
    const startTime = Date.now() - 400;
    const animation = { from: 0, to: 90, duration: 300, startTime, active: true };
    const result = updateRotationAnimation(animation, Date.now());
    expect(result.active).toBe(false);
  });
});
