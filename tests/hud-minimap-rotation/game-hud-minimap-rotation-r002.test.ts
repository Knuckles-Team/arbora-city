// spec: GAME-HUD-MINIMAP-ROTATION-R002
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/hud/minimap-rotation/heading';
describe('GAME-HUD-MINIMAP-ROTATION-R002', () => {
  it('exports function rotateByHeading', () => {
    expect(typeof mod.rotateByHeading).toBe('function');
  });
  it('function rotateByHeading is exported', () => {
    expect(typeof mod.rotateByHeading).toBe('function');
  });
  it('function getEntityRotation is exported', () => {
    expect(typeof mod.getEntityRotation).toBe('function');
  });
  it('function calculateAngle is exported', () => {
    expect(typeof mod.calculateAngle).toBe('function');
  });
});
