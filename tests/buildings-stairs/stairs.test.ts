// spec: STAIRS-R001
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/buildings/stairs/generate';
describe('STAIRS-R001', () => {
  it('exports function generateStaircase', () => {
    expect(typeof mod.generateStaircase).toBe('function');
  });
  it('function generateStaircase is exported', () => {
    expect(typeof mod.generateStaircase).toBe('function');
  });
  it('function getBuildingStaircases is exported', () => {
    expect(typeof mod.getBuildingStaircases).toBe('function');
  });
  it('function getStaircasesToFloor is exported', () => {
    expect(typeof mod.getStaircasesToFloor).toBe('function');
  });
});
