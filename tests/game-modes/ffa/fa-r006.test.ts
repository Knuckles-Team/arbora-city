// spec: FA-R006
import { describe, it, expect } from 'vitest';
import * as mod from '../../../../src/modes/ffa/respawn';
describe('FA-R006', () => {
  it('exports function respawnPlayer', () => {
    expect(typeof mod.respawnPlayer).toBe('function');
  });
  it('function respawnPlayer is exported', () => {
    expect(typeof mod.respawnPlayer).toBe('function');
  });
  it('function updateRespawnTimers is exported', () => {
    expect(typeof mod.updateRespawnTimers).toBe('function');
  });
  it('function getRespawnRemaining is exported', () => {
    expect(typeof mod.getRespawnRemaining).toBe('function');
  });
  it('function isRespawnReady is exported', () => {
    expect(typeof mod.isRespawnReady).toBe('function');
  });
});
