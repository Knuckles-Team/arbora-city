// GAME-MODES-DEFENSE — Defense match start and state management
// spec: GAME-MODES-DEFENSE-R001
import { describe, it, expect, beforeEach } from 'vitest';
import {
  startDefenseMatch,
  getDefenseState,
  getBase,
  resetDefense,
  type DefenseSettings,
  type DefenseMatchState,
} from '../../../src/modes/defense';

describe('GAME-MODES-DEFENSE-R001 — Defense match start and state management', () => {
  beforeEach(() => {
    resetDefense();
  });

  it('should start a defense match in active status', () => {
    const state = startDefenseMatch();
    expect(state.status).toBe('active');
  });

  it('should initialize currentWave to 1', () => {
    const state = startDefenseMatch();
    expect(state.currentWave).toBe(1);
  });

  it('should set startTime to current time', () => {
    const state = startDefenseMatch();
    expect(state.startTime).toBeGreaterThan(0);
    expect(state.startTime).toBeLessThanOrEqual(Date.now());
  });

  it('should initialize turretCount to 0', () => {
    const state = startDefenseMatch();
    expect(state.turretCount).toBe(0);
  });

  it('should return the match state', () => {
    const state = startDefenseMatch();
    expect(state).toHaveProperty('status', 'active');
    expect(state).toHaveProperty('settings');
    expect(state).toHaveProperty('base');
    expect(state).toHaveProperty('currentWave');
  });

  it('should return state via getDefenseState', () => {
    startDefenseMatch();
    const state = getDefenseState();
    expect(state).toBeDefined();
    expect(state.status).toBe('active');
  });

  it('should return the base via getBase', () => {
    startDefenseMatch();
    const base = getBase();
    expect(base).toBeDefined();
    expect(base.maxHealth).toBe(500);
    expect(base.currentHealth).toBe(500);
  });

  it('should apply custom settings when provided', () => {
    const settings: DefenseSettings = {
      baseHealth: 1000,
      basePosition: { x: 10, y: 0, z: 10 },
      baseRadius: 30,
      waveDurationMs: 120000,
      waveCount: 20,
      turretCost: 200,
    };
    const state = startDefenseMatch(settings);
    expect(state.settings.baseHealth).toBe(1000);
    expect(state.settings.baseRadius).toBe(30);
    expect(state.settings.turretCost).toBe(200);
  });

  it('should set base health and position from settings', () => {
    startDefenseMatch({ baseHealth: 800, baseRadius: 25 });
    const base = getBase();
    expect(base.maxHealth).toBe(800);
    expect(base.currentHealth).toBe(800);
    expect(base.radius).toBe(25);
  });

  it('should reset defense state', () => {
    startDefenseMatch();
    expect(getDefenseState().status).toBe('active');
    resetDefense();
    const state = getDefenseState();
    expect(state.status).toBe('idle');
    expect(state.currentWave).toBe(0);
    expect(state.startTime).toBe(0);
    expect(state.turretCount).toBe(0);
  });

  it('should default to standard settings when none provided', () => {
    const state = startDefenseMatch();
    expect(state.settings.baseHealth).toBe(500);
    expect(state.settings.waveDurationMs).toBe(60000);
    expect(state.settings.waveCount).toBe(10);
    expect(state.settings.turretCost).toBe(100);
  });

  it('should not override existing settings that are omitted', () => {
    startDefenseMatch({ baseHealth: 2000 });
    // waveCount should remain the default since it wasn't overridden
    expect(getDefenseState().settings.waveCount).toBe(10);
  });
});
