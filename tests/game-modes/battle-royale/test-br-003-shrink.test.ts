// GAME-MODES-BATTLE-ROYALE — Battle royale zone shrink over time
// spec: GAME-MODES-BATTLE-ROYALE-R003
import { describe, it, expect, beforeEach } from 'vitest';
import {
  startBRMatch,
  setPlayerCount,
  resetBRMatch,
  getBRMatchState,
  getCurrentZone,
  spawnZone,
  scheduleShrink,
  shrinkZone,
  updateShrinkCountdown,
  getShrinkCountdown,
  isShrinking,
  resetShrinkState,
} from '../../../src/modes/battle-royale';

describe('GAME-MODES-BATTLE-ROYALE-R003 — Battle royale zone shrink', () => {
  beforeEach(() => {
    resetBRMatch();
    resetShrinkState();
  });

  it('should schedule zone shrink', () => {
    startBRMatch({ shrinkIntervalMs: 60000 });
    scheduleShrink();
    expect(isShrinking()).toBe(true);
  });

  it('should perform the zone shrink', () => {
    startBRMatch({ shrinkIntervalMs: 60000, shrinkAmount: 100, minZoneRadius: 50 });
    spawnZone({ x: 0, y: 0, z: 0 }, 500);

    const result = shrinkZone();
    expect(result).toBe(true);
    expect(getCurrentZone().radius).toBe(400);
  });

  it('should not shrink below minZoneRadius', () => {
    startBRMatch({ shrinkIntervalMs: 60000, shrinkAmount: 100, minZoneRadius: 50 });
    spawnZone({ x: 0, y: 0, z: 0 }, 120);

    // Shrink to 20, but min is 50
    shrinkZone();
    expect(getCurrentZone().radius).toBe(50);

    // Should return false once at min radius
    const result = shrinkZone();
    expect(result).toBe(false);
    expect(getCurrentZone().shrinkPhase).toBe('stopped');
  });

  it('should update shrink countdown and trigger shrink when zero', () => {
    startBRMatch({ shrinkIntervalMs: 30000 });
    spawnZone({ x: 0, y: 0, z: 0 }, 500);
    scheduleShrink();

    expect(isShrinking()).toBe(true);

    // Tick countdown past zero
    const triggered = updateShrinkCountdown(30000);
    expect(triggered).toBe(true);
    expect(getCurrentZone().radius).toBe(400);
  });

  it('should not trigger shrink when countdown not elapsed', () => {
    startBRMatch({ shrinkIntervalMs: 60000 });
    spawnZone({ x: 0, y: 0, z: 0 }, 500);
    scheduleShrink();

    const triggered = updateShrinkCountdown(30000);
    expect(triggered).toBe(false);
  });

  it('should get shrink countdown value', () => {
    startBRMatch({ shrinkIntervalMs: 60000 });
    scheduleShrink();

    expect(getShrinkCountdown()).toBe(60000);

    updateShrinkCountdown(10000);
    expect(getShrinkCountdown()).toBe(50000);
  });

  it('should return false countdown when not scheduled', () => {
    startBRMatch({});
    expect(getShrinkCountdown()).toBe(0);
  });

  it('should reset shrink state', () => {
    startBRMatch({ shrinkIntervalMs: 60000 });
    scheduleShrink();
    expect(isShrinking()).toBe(true);

    resetShrinkState();
    expect(isShrinking()).toBe(false);
    expect(getShrinkCountdown()).toBe(0);
  });

  it('should shift zone center toward nextCenter on shrink', () => {
    startBRMatch({ shrinkIntervalMs: 60000, shrinkAmount: 100 });
    spawnZone({ x: 0, y: 0, z: 0 }, 500);

    const state = getBRMatchState();
    state.currentZone.nextCenter = { x: 100, y: 0, z: 100 };

    shrinkZone();

    // Center should have shifted by 30% toward target
    expect(state.currentZone.center.x).toBe(30);
    expect(state.currentZone.center.z).toBe(30);
  });

  it('should not trigger shrink if not scheduled', () => {
    startBRMatch({});
    spawnZone({ x: 0, y: 0, z: 0 }, 500);

    const result = shrinkZone();
    // shrinkZone should still work even if not scheduled (it just needs match state)
    expect(result).toBe(true);
    expect(isShrinking()).toBe(false);
  });
});
