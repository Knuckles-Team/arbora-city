// spec: KEYS-R004
import { describe, it, expect } from 'vitest';
import { unlockDoor, lockDoor, isDoorLocked, listDoors } from '../../../src/items/keys/unlock.ts';
describe('KEYS-R004', () => {
  it('exports unlockDoor', () => {
    expect(typeof unlockDoor).toBe('function');
  });
  it('exports lockDoor', () => {
    expect(typeof lockDoor).toBe('function');
  });
  it('exports isDoorLocked', () => {
    expect(typeof isDoorLocked).toBe('function');
  });
  it('exports listDoors', () => {
    expect(typeof listDoors).toBe('function');
  });
});
