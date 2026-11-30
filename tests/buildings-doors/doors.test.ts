// spec: DOORS-R001
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/buildings/doors/open';
describe('DOORS-R001', () => {
  it('exports function openDoor', () => {
    expect(typeof mod.openDoor).toBe('function');
  });
  it('function openDoor is exported', () => {
    expect(typeof mod.openDoor).toBe('function');
  });
  it('function canOpenDoor is exported', () => {
    expect(typeof mod.canOpenDoor).toBe('function');
  });
  it('function getOpenProgress is exported', () => {
    expect(typeof mod.getOpenProgress).toBe('function');
  });
});
