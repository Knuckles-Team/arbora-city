// spec: FA-R003
import { describe, it, expect } from 'vitest';
import * as mod from '../../../../src/modes/ffa/deaths';
describe('FA-R003', () => {
  it('exports function recordDeath', () => {
    expect(typeof mod.recordDeath).toBe('function');
  });
  it('function recordDeath is exported', () => {
    expect(typeof mod.recordDeath).toBe('function');
  });
  it('function getPlayerDeaths is exported', () => {
    expect(typeof mod.getPlayerDeaths).toBe('function');
  });
  it('function getDeathCountFromState is exported', () => {
    expect(typeof mod.getDeathCountFromState).toBe('function');
  });
  it('function getTotalDeaths is exported', () => {
    expect(typeof mod.getTotalDeaths).toBe('function');
  });
  it('function getKDRatio is exported', () => {
    expect(typeof mod.getKDRatio).toBe('function');
  });
});
