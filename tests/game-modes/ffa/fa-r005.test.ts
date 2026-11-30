// spec: FA-R005
import { describe, it, expect } from 'vitest';
import * as mod from '../../../../src/modes/ffa/eliminate';
describe('FA-R005', () => {
  it('exports function eliminatePlayer', () => {
    expect(typeof mod.eliminatePlayer).toBe('function');
  });
  it('function eliminatePlayer is exported', () => {
    expect(typeof mod.eliminatePlayer).toBe('function');
  });
  it('function isPlayerEliminated is exported', () => {
    expect(typeof mod.isPlayerEliminated).toBe('function');
  });
  it('function getEliminatedCount is exported', () => {
    expect(typeof mod.getEliminatedCount).toBe('function');
  });
  it('function getRemainingPlayers is exported', () => {
    expect(typeof mod.getRemainingPlayers).toBe('function');
  });
  it('function isLastManStanding is exported', () => {
    expect(typeof mod.isLastManStanding).toBe('function');
  });
  it('function getLastManStanding is exported', () => {
    expect(typeof mod.getLastManStanding).toBe('function');
  });
});
