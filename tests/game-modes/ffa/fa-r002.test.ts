// spec: FA-R002
import { describe, it, expect } from 'vitest';
import * as mod from '../../../../src/modes/ffa/kills';
describe('FA-R002', () => {
  it('exports function recordKill', () => {
    expect(typeof mod.recordKill).toBe('function');
  });
  it('function recordKill is exported', () => {
    expect(typeof mod.recordKill).toBe('function');
  });
  it('function getPlayerKills is exported', () => {
    expect(typeof mod.getPlayerKills).toBe('function');
  });
  it('function getTotalKills is exported', () => {
    expect(typeof mod.getTotalKills).toBe('function');
  });
  it('function getKillCountFromState is exported', () => {
    expect(typeof mod.getKillCountFromState).toBe('function');
  });
  it('function getKillLeaderboard is exported', () => {
    expect(typeof mod.getKillLeaderboard).toBe('function');
  });
});
