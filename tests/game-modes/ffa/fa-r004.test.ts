// spec: FA-R004
import { describe, it, expect } from 'vitest';
import * as mod from '../../../../src/modes/ffa/spawn';
describe('FA-R004', () => {
  it('exports function spawnPlayer', () => {
    expect(typeof mod.spawnPlayer).toBe('function');
  });
  it('function spawnPlayer is exported', () => {
    expect(typeof mod.spawnPlayer).toBe('function');
  });
  it('function spawnAllPlayers is exported', () => {
    expect(typeof mod.spawnAllPlayers).toBe('function');
  });
  it('function getPlayerSpawn is exported', () => {
    expect(typeof mod.getPlayerSpawn).toBe('function');
  });
});
