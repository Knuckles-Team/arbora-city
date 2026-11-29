import { describe, it, expect } from 'vitest';
import { LightningManager } from '../../../src/game/weather/weather/lightning/lightning';

describe('GAME-WEATHER-LIGHTNING-R001 — Lightning strike', () => {
  it('should generate a lightning strike', () => {
    const manager = new LightningManager();
    const strike = manager.generateStrike(100, 100);
    expect(strike).not.toBeNull();
    expect(strike.x).toBe(100);
    expect(strike.active).toBe(true);
  });

  it('should limit max strikes (10)', () => {
    const manager = new LightningManager();
    for (let i = 0; i < 15; i++) {
      manager.generateStrike(i, i);
    }
    expect(manager.getStrikes().length).toBeLessThanOrEqual(10);
  });
});

describe('GAME-WEATHER-LIGHTNING-R002 — Thunder sound', () => {
  it('should play thunder after lightning', () => {
    const manager = new LightningManager();
    const strike = manager.generateStrike(100, 100);
    const thunder = manager.playThunder(strike.id, 10);
    expect(thunder.delay).toBeGreaterThan(0);
  });
});

describe('GAME-WEATHER-LIGHTNING-R003 — Sky flash', () => {
  it('should flash the sky', () => {
    const manager = new LightningManager();
    const flash = manager.flashSky(1.0, 5);
    expect(flash.intensity).toBe(1.0);
    expect(flash.active).toBe(true);
  });

  it('should get flash intensity', () => {
    const manager = new LightningManager();
    manager.flashSky(0.5, 3);
    expect(manager.getFlashIntensity()).toBeGreaterThan(0);
  });
});

describe('GAME-WEATHER-LIGHTNING-R004 — Fire ignition', () => {
  it('should ignite fire at strike location', () => {
    const manager = new LightningManager();
    const result = manager.igniteFire(100, 100);
    expect(result).toBe(true);
  });
});

describe('GAME-WEATHER-LIGHTNING-R005 — Lightning damage', () => {
  it('should deal damage to entities', () => {
    const manager = new LightningManager();
    const damages = manager.damageEntities(100, 100, 5);
    expect(damages.length).toBeGreaterThan(0);
    for (const d of damages) {
      expect(d.amount).toBeGreaterThan(0);
    }
  });
});

describe('GAME-WEATHER-LIGHTNING-R006 — Lightning chain', () => {
  it('should chain lightning to nearby objects', () => {
    const manager = new LightningManager();
    const chains = manager.chainLightning(100, 100, 3);
    expect(chains.length).toBe(3);
    for (const chain of chains) {
      expect(chain.conductivity).toBeGreaterThanOrEqual(0.5);
    }
  });
});
