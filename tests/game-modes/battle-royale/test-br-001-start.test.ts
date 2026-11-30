// GAME-MODES-BATTLE-ROYALE — Battle royale match start and initialization
// spec: GAME-MODES-BATTLE-ROYALE-R001
import { describe, it, expect, beforeEach } from 'vitest';
import {
  startBRMatch,
  getBRMatchState,
  setPlayerCount,
  getPlayerCount,
  resetBRMatch,
} from '../../../src/modes/battle-royale';
import { spawnZone } from '../../../src/modes/battle-royale/zone';

describe('GAME-MODES-BATTLE-ROYALE-R001 — Battle royale match start', () => {
  beforeEach(() => {
    resetBRMatch();
  });

  it('should start a BR match and return the match state', () => {
    const state = startBRMatch({});
    expect(state).toBeDefined();
    expect(state.status).toBe('active');
  });

  it('should set default settings when none provided', () => {
    const state = startBRMatch({});
    expect(state.settings.initialZoneRadius).toBe(1000);
    expect(state.settings.minZoneRadius).toBe(50);
    expect(state.settings.shrinkIntervalMs).toBe(60000);
    expect(state.settings.shrinkAmount).toBe(100);
    expect(state.settings.lootSpawnCount).toBe(50);
  });

  it('should apply custom settings', () => {
    const state = startBRMatch({
      initialZoneRadius: 500,
      minZoneRadius: 25,
      shrinkAmount: 50,
      lootSpawnCount: 20,
    });
    expect(state.settings.initialZoneRadius).toBe(500);
    expect(state.settings.minZoneRadius).toBe(25);
    expect(state.settings.shrinkAmount).toBe(50);
    expect(state.settings.lootSpawnCount).toBe(20);
  });

  it('should initialize the zone at the default center', () => {
    resetBRMatch();
    spawnZone({ x: 0, y: 0, z: 0 }, 500);
    startBRMatch({});
    const zone = getBRMatchState().currentZone;
    expect(zone.center.x).toBe(0);
    expect(zone.center.z).toBe(0);
    expect(zone.radius).toBe(1000);
    expect(zone.shrinkPhase).toBe('initial');
  });

  it('should initialize with custom zone radius', () => {
    startBRMatch({ initialZoneRadius: 750 });
    const zone = getBRMatchState().currentZone;
    expect(zone.radius).toBe(750);
  });

  it('should set the status to active', () => {
    const state = startBRMatch({});
    expect(state.status).toBe('active');
    expect(getBRMatchState().status).toBe('active');
  });

  it('should generate loot items based on lootSpawnCount', () => {
    startBRMatch({ lootSpawnCount: 10 });
    const state = getBRMatchState();
    expect(state.lootItems).toHaveLength(10);
  });

  it('should have default player count of 0', () => {
    startBRMatch({});
    expect(getPlayerCount()).toBe(0);
  });

  it('should allow setting player count', () => {
    startBRMatch({});
    setPlayerCount(64);
    expect(getPlayerCount()).toBe(64);
  });

  it('should record the start time', () => {
    startBRMatch({});
    const state = getBRMatchState();
    expect(state.startTime).toBeGreaterThanOrEqual(Date.now() - 1000);
  });

  it('should reset BR state back to idle', () => {
    startBRMatch({});
    resetBRMatch();
    expect(getBRMatchState().status).toBe('idle');
    expect(getPlayerCount()).toBe(0);
    expect(getBRMatchState().startTime).toBe(0);
    expect(getBRMatchState().lootItems).toHaveLength(0);
  });

  it('should reset player count to 0', () => {
    startBRMatch({});
    setPlayerCount(100);
    resetBRMatch();
    expect(getPlayerCount()).toBe(0);
  });
});
