// spec: INTERIORS-R001
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/buildings/interiors/rooms';
describe('INTERIORS-R001', () => {
  it('exports function generateRooms', () => {
    expect(typeof mod.generateRooms).toBe('function');
  });
  it('function generateRooms is exported', () => {
    expect(typeof mod.generateRooms).toBe('function');
  });
  it('function getRoomsForBuilding is exported', () => {
    expect(typeof mod.getRoomsForBuilding).toBe('function');
  });
  it('function countRooms is exported', () => {
    expect(typeof mod.countRooms).toBe('function');
  });
});
