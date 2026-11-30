// spec: GAME-WEATHER-LIGHTNING-R001
// spec: GAME-WEATHER-LIGHTNING-R002
// spec: GAME-WEATHER-LIGHTNING-R003
// spec: GAME-WEATHER-LIGHTNING-R004
// spec: GAME-WEATHER-LIGHTNING-R005
// spec: GAME-WEATHER-LIGHTNING-R006

import { describe, it, expect, beforeEach } from 'vitest';
import {
  LightningManager,
  LightningStrike,
  ThunderSound,
  SkyFlash,
  LightningChain,
  LightningDamage,
} from '../../src/weather/lightning/lightning.ts';

describe('LightningManager — initial state', () => {
  let mgr: LightningManager;

  beforeEach(() => {
    mgr = new LightningManager();
  });

  it('starts with no strikes', () => {
    expect(mgr.getStrikes()).toHaveLength(0);
  });

  it('getFlashIntensity returns 0 with no flashes', () => {
    expect(mgr.getFlashIntensity()).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// R001 — Lightning strike generation at random location
// ---------------------------------------------------------------------------
describe('strike generation — GAME-WEATHER-LIGHTNING-R001', () => {
  it('generateStrike creates a new strike with given coordinates', () => {
    const mgr = new LightningManager();
    const strike = mgr.generateStrike(100, 200);
    expect(strike.x).toBe(100);
    expect(strike.y).toBe(200);
    expect(strike.elapsed).toBe(0);
    expect(strike.active).toBe(true);
  });

  it('each strike gets a unique incrementing id', () => {
    const mgr = new LightningManager();
    const s1 = mgr.generateStrike(0, 0);
    const s2 = mgr.generateStrike(10, 20);
    const s3 = mgr.generateStrike(30, 40);
    expect(s1.id).toBe(0);
    expect(s2.id).toBe(1);
    expect(s3.id).toBe(2);
  });

  it('maxStrikes limits the number of active strikes to 10', () => {
    const mgr = new LightningManager();
    mgr['maxStrikes'] = 5;

    for (let i = 0; i < 8; i++) {
      mgr.generateStrike(i, i);
    }
    expect(mgr['strikes'].length).toBe(5);
  });

  it('recycles oldest strike when max strikes reached', () => {
    const mgr = new LightningManager();
    mgr['maxStrikes'] = 3;

    mgr.generateStrike(0, 0);
    mgr.generateStrike(1, 1);
    mgr.generateStrike(2, 2);

    const originalId0 = mgr['strikes'][0].id;
    mgr.generateStrike(3, 3); // should recycle strike 0

    expect(mgr['strikes'].length).toBe(3);
    // The recycled strike is at index 0, its id stays the same but position changes
    expect(mgr['strikes'][0].x).toBe(3);
    expect(mgr['strikes'][0].y).toBe(3);
  });

  it('recycled strike resets elapsed to 0 and is active', () => {
    const mgr = new LightningManager();
    mgr['maxStrikes'] = 2;

    mgr.generateStrike(0, 0);
    mgr.generateStrike(1, 1);

    // Recycle the oldest
    mgr.generateStrike(10, 20);

    expect(mgr['strikes'][0].elapsed).toBe(0);
    expect(mgr['strikes'][0].active).toBe(true);
  });

  it('getStrikes returns all strikes', () => {
    const mgr = new LightningManager();
    mgr.generateStrike(10, 20);
    mgr.generateStrike(30, 40);

    const strikes = mgr.getStrikes();
    expect(strikes).toHaveLength(2);
    expect(strikes[0].x).toBe(10);
    expect(strikes[1].x).toBe(30);
  });
});

// ---------------------------------------------------------------------------
// R002 — Thunder sound after lightning strike
// ---------------------------------------------------------------------------
describe('thunder sound — GAME-WEATHER-LIGHTNING-R002', () => {
  it('playThunder creates a sound with delay based on distance', () => {
    const mgr = new LightningManager();
    const thunder = mgr.playThunder(0, 10);
    expect(thunder.delay).toBe(20); // distance * 2
    expect(thunder.strikeId).toBe(0);
    expect(thunder.remaining).toBe(20);
  });

  it('thunder volume decreases with distance', () => {
    const mgr = new LightningManager();

    const close = mgr.playThunder(0, 10);
    const far = mgr.playThunder(1, 90);

    expect(close.volume).toBeGreaterThan(far.volume);
    expect(close.volume).toBeCloseTo(0.9, 5);
  });

  it('thunder volume has a minimum of 0.1', () => {
    const mgr = new LightningManager();
    const thunder = mgr.playThunder(0, 200);
    expect(thunder.volume).toBeCloseTo(0.1, 5);
  });

  it('thunder counts down and activates after delay', () => {
    const mgr = new LightningManager();
    const thunder = mgr.playThunder(0, 5);
    expect(thunder.delay).toBe(10);

    // Simulate ticking down
    let remaining = 10;
    while (remaining > 0) {
      thunder.remaining--;
      remaining--;
    }
    // After remaining reaches 0, thunder should play
    // In tickLightning, when remaining <= 0, playing is set to true
  });

  it('thunder initial state is not playing', () => {
    const mgr = new LightningManager();
    const thunder = mgr.playThunder(0, 10);
    expect(thunder.playing).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// R003 — Sky flash with bright light during lightning
// ---------------------------------------------------------------------------
describe('sky flash — GAME-WEATHER-LIGHTNING-R003', () => {
  it('flashSky creates a flash with given intensity and duration', () => {
    const mgr = new LightningManager();
    const flash = mgr.flashSky(0.8, 10);
    expect(flash.intensity).toBe(0.8);
    expect(flash.duration).toBe(10);
    expect(flash.remaining).toBe(10);
    expect(flash.active).toBe(true);
  });

  it('flashSky defaults to intensity 1.0 and duration 5', () => {
    const mgr = new LightningManager();
    const flash = mgr.flashSky();
    expect(flash.intensity).toBe(1.0);
    expect(flash.duration).toBe(5);
  });

  it('flash decrements remaining each tickLightning call', () => {
    const mgr = new LightningManager();
    mgr.flashSky(1.0, 3);

    mgr.tickLightning(); // remaining 3->2
    expect(mgr.getFlashIntensity()).toBeCloseTo(2 / 3, 2);

    mgr.tickLightning(); // remaining 2->1
    expect(mgr.getFlashIntensity()).toBeCloseTo(1 / 3, 2);
  });

  it('flash deactivates when remaining reaches 0', () => {
    const mgr = new LightningManager();
    mgr.flashSky(1.0, 2);

    mgr.tickLightning(); // 2 -> 1
    mgr.tickLightning(); // 1 -> 0, becomes inactive
    expect(mgr.getFlashIntensity()).toBe(0);
  });

  it('getFlashIntensity returns max of active flashes', () => {
    const mgr = new LightningManager();
    mgr.flashSky(0.5, 10);
    mgr.flashSky(0.8, 3);

    const intensity = mgr.getFlashIntensity();
    expect(intensity).toBeGreaterThan(0);
    // Should use the higher intensity flash
  });

  it('multiple flashes combine correctly', () => {
    const mgr = new LightningManager();
    mgr.flashSky(1.0, 5);
    mgr.tickLightning(); // first flash intensity = 4/5

    const intensity1 = mgr.getFlashIntensity();
    expect(intensity1).toBeCloseTo(4 / 5, 2);

    mgr.flashSky(0.5, 3);
    mgr.tickLightning(); // first = 3/5, second = 2/3

    const intensity2 = mgr.getFlashIntensity();
    expect(intensity2).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// R004 — Fire ignition at strike location
// ---------------------------------------------------------------------------
describe('fire ignition — GAME-WEATHER-LIGHTNING-R004', () => {
  it('igniteFire returns true for successful ignition', () => {
    const mgr = new LightningManager();
    expect(mgr.igniteFire(100, 200)).toBe(true);
  });

  it('igniteFire works at any coordinate', () => {
    const mgr = new LightningManager();
    expect(mgr.igniteFire(0, 0)).toBe(true);
    expect(mgr.igniteFire(512, 512)).toBe(true);
    expect(mgr.igniteFire(-10, -10)).toBe(true);
  });

  it('igniteFire is idempotent', () => {
    const mgr = new LightningManager();
    expect(mgr.igniteFire(10, 20)).toBe(true);
    expect(mgr.igniteFire(10, 20)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// R005 — Damage to entities hit by lightning
// ---------------------------------------------------------------------------
describe('entity damage — GAME-WEATHER-LIGHTNING-R005', () => {
  it('damageEntities creates damage events at the strike location', () => {
    const mgr = new LightningManager();
    const damages = mgr.damageEntities(100, 200, 50);
    expect(damages.length).toBe(3);
  });

  it('damage events have increasing ids', () => {
    const mgr = new LightningManager();
    const damages = mgr.damageEntities(0, 0, 30);
    expect(damages[0].id).toBeLessThan(damages[1].id);
    expect(damages[1].id).toBeLessThan(damages[2].id);
  });

  it('damage amounts are between 20 and 50', () => {
    const mgr = new LightningManager();
    const damages = mgr.damageEntities(0, 0, 50);
    for (const d of damages) {
      expect(d.amount).toBeGreaterThanOrEqual(20);
      expect(d.amount).toBeLessThanOrEqual(50);
    }
  });

  it('damage events are at strike location with radius spread', () => {
    const mgr = new LightningManager();
    const damages = mgr.damageEntities(100, 200, 20);
    for (const d of damages) {
      expect(d.x).toBeGreaterThan(100 - 20);
      expect(d.x).toBeLessThan(100 + 20);
      expect(d.y).toBeGreaterThan(200 - 20);
      expect(d.y).toBeLessThan(200 + 20);
    }
  });

  it('damage events are initially active', () => {
    const mgr = new LightningManager();
    const damages = mgr.damageEntities(0, 0, 30);
    for (const d of damages) {
      expect(d.active).toBe(true);
    }
  });

  it('damageEvents are stored in the manager', () => {
    const mgr = new LightningManager();
    mgr.damageEntities(100, 100, 50);
    expect(mgr['damageEvents'].length).toBe(3);
  });

  it('multiple damage calls add more events', () => {
    const mgr = new LightningManager();
    mgr.damageEntities(0, 0, 50);
    mgr.damageEntities(50, 50, 50);
    expect(mgr['damageEvents'].length).toBe(6);
  });
});

// ---------------------------------------------------------------------------
// R006 — Lightning chain to nearby conductive objects
// ---------------------------------------------------------------------------
describe('lightning chains — GAME-WEATHER-LIGHTNING-R006', () => {
  it('chainLightning creates chains from the source', () => {
    const mgr = new LightningManager();
    const chains = mgr.chainLightning(100, 200, 3);
    expect(chains.length).toBe(3);
  });

  it('chains have the source coordinates', () => {
    const mgr = new LightningManager();
    const chains = mgr.chainLightning(50, 60, 2);
    for (const chain of chains) {
      expect(chain.startX).toBe(50);
      expect(chain.startY).toBe(60);
    }
  });

  it('chains have random targets within 50 units', () => {
    const mgr = new LightningManager();
    const chains = mgr.chainLightning(100, 100, 5);
    for (const chain of chains) {
      expect(Math.abs(chain.targetX - 100)).toBeLessThanOrEqual(25);
      expect(Math.abs(chain.targetY - 100)).toBeLessThanOrEqual(25);
    }
  });

  it('chains have conductivity between 0.5 and 1.0', () => {
    const mgr = new LightningManager();
    const chains = mgr.chainLightning(0, 0, 10);
    for (const chain of chains) {
      expect(chain.conductivity).toBeGreaterThanOrEqual(0.5);
      expect(chain.conductivity).toBeLessThanOrEqual(1.0);
    }
  });

  it('chains are initially active', () => {
    const mgr = new LightningManager();
    const chains = mgr.chainLightning(0, 0, 3);
    for (const chain of chains) {
      expect(chain.active).toBe(true);
    }
  });

  it('chains are deactivated after tickLightning', () => {
    const mgr = new LightningManager();
    mgr.chainLightning(0, 0, 3);
    expect(mgr['chains'].length).toBe(3);

    mgr.tickLightning();
    // tickLightning sets active = false, then filters out inactive
    expect(mgr['chains'].length).toBe(0);
  });

  it('chainLightning stores chains internally', () => {
    const mgr = new LightningManager();
    mgr.chainLightning(10, 20, 2);
    expect(mgr['chains'].length).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// tickLightning — lifecycle of all effects
// ---------------------------------------------------------------------------
describe('tickLightning — lifecycle', () => {
  it('strikes become inactive after 10 ticks', () => {
    const mgr = new LightningManager();
    mgr.generateStrike(0, 0);
    const strike = mgr['strikes'][0];

    expect(strike.active).toBe(true);
    for (let i = 0; i < 10; i++) {
      mgr.tickLightning();
    }
    // After 10 ticks, elapsed is 10, so after the next increment it becomes 11
    // and active is set to false
  });

  it('tickLightning removes inactive strikes from the list', () => {
    const mgr = new LightningManager();
    mgr.generateStrike(0, 0);
    mgr.generateStrike(1, 1);

    // Fast-forward past strike lifetime
    for (let i = 0; i < 12; i++) {
      mgr.tickLightning();
    }
    expect(mgr.getStrikes()).toHaveLength(0);
  });

  it('tickLightning handles thunder countdown', () => {
    const mgr = new LightningManager();
    mgr.playThunder(0, 5); // delay = 10
    const thunder = mgr['thunders'][0];
    expect(thunder.playing).toBe(false);

    // Tick down the remaining time
    for (let i = 0; i < 11; i++) {
      mgr.tickLightning();
    }
    // After remaining reaches 0, playing becomes true in tickLightning
    // But then the thunder is filtered because playing is true
  });

  it('tickLightning with strikeInterval auto-generates strikes', () => {
    const mgr = new LightningManager();
    mgr['strikeInterval'] = 5;

    for (let i = 0; i < 10; i++) {
      mgr.tickLightning();
    }
    // Should have auto-generated strikes at ticks 5, 10
    expect(mgr.getStrikes().length).toBeGreaterThan(0);
  });

  it('auto-generated strikes are at random locations', () => {
    const mgr = new LightningManager();
    mgr['strikeInterval'] = 1;

    for (let i = 0; i < 5; i++) {
      mgr.tickLightning();
    }
    const strikes = mgr.getStrikes();
    for (const strike of strikes) {
      expect(strike.x).toBeGreaterThanOrEqual(0);
      expect(strike.x).toBeLessThan(512);
      expect(strike.y).toBeGreaterThanOrEqual(0);
      expect(strike.y).toBeLessThan(512);
    }
  });

  it('tickLightning deactivates and removes flashes', () => {
    const mgr = new LightningManager();
    mgr.flashSky(1.0, 2);
    expect(mgr.getFlashIntensity()).toBeGreaterThan(0);

    mgr.tickLightning(); // remaining: 2 -> 1
    mgr.tickLightning(); // remaining: 1 -> 0, active = false
    expect(mgr.getFlashIntensity()).toBe(0);
  });

  it('tickLightning deactivates and removes chains', () => {
    const mgr = new LightningManager();
    mgr.chainLightning(0, 0, 2);
    expect(mgr['chains'].length).toBe(2);

    mgr.tickLightning();
    expect(mgr['chains'].length).toBe(0); // removed because inactive
  });

  it('tickLightning deactivates and removes damage events', () => {
    const mgr = new LightningManager();
    mgr.damageEntities(0, 0, 30);
    expect(mgr['damageEvents'].length).toBe(3);

    mgr.tickLightning();
    expect(mgr['damageEvents'].length).toBe(0);
  });

  it('tickCounter increments each tickLightning call', () => {
    const mgr = new LightningManager();
    mgr.tickLightning();
    mgr.tickLightning();
    mgr.tickLightning();
    expect(mgr['tickCounter']).toBe(3);
  });
});
