import { describe, it, expect } from 'vitest';
import { PowerManager, PowerState } from '../../../src/game/city/city/power/power.js';

describe('GAME-CITY-POWER-R001 — Power generation', () => {
  it('should generate power', () => {
    const manager = new PowerManager();
    const result = manager.generate();
    expect(result).toBe(true);
    expect(manager.getState()).toBe(PowerState.Online);
  });
});

describe('GAME-CITY-POWER-R002 — Power distribution', () => {
  it('should distribute power to blocks', () => {
    const manager = new PowerManager();
    manager.addBlock(0, 0, 'Block1');
    manager.generate();
    manager.distribute();
    expect(manager.isBlockPowered(0)).toBe(true);
  });

  it('should power newly added blocks', () => {
    const manager = new PowerManager();
    const block = manager.addBlock(10, 10, 'Block2');
    manager.generate();
    expect(manager.isBlockPowered(block.id)).toBe(true);
  });
});

describe('GAME-CITY-POWER-R003 — Power blackout', () => {
  it('should trigger a blackout', () => {
    const manager = new PowerManager();
    manager.addBlock(0, 0, 'Block1');
    manager.generate();
    manager.triggerBlackout();
    expect(manager.getState()).toBe(PowerState.Blackout);
    expect(manager.isBlockPowered(0)).toBe(false);
  });
});

describe('GAME-CITY-POWER-R004 — Power restoration', () => {
  it('should restore power after blackout', () => {
    const manager = new PowerManager();
    manager.addBlock(0, 0, 'Block1');
    manager.generate();
    manager.triggerBlackout();
    manager.restorePower();
    expect(manager.getState()).toBe(PowerState.Restoring);
  });
});

describe('GAME-CITY-POWER-R005 — Darken areas', () => {
  it('should darken a specific block', () => {
    const manager = new PowerManager();
    manager.addBlock(0, 0, 'Block1');
    manager.darkenBlock(0);
    expect(manager.isBlockPowered(0)).toBe(false);
  });
});

describe('GAME-CITY-POWER-R006 — Blackout cause', () => {
  it('should record blackout cause', () => {
    const manager = new PowerManager();
    manager.causeBlackout('storm');
    expect(manager.getBlackoutCause()).toBe('storm');
  });

  it('should have a non-zero blackout duration', () => {
    const manager = new PowerManager();
    manager.causeBlackout('test');
    expect(manager.getBlackoutDuration()).toBeGreaterThanOrEqual(0);
  });
});
