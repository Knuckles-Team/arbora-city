// GAME-NPC-ESCORT-R001
// GAME-NPC-ESCORT-R002
// GAME-NPC-ESCORT-R003
// GAME-NPC-ESCORT-R004
// GAME-NPC-ESCORT-R005

import { describe, it, expect } from 'vitest';
import { assignEscortTask, getEscort, getActiveEscorts, deactivateEscort, removeEscort } from '../../../src/game/npc/escort/assign.js';
import { followPlayer, getFollowState, isFollowing, stopEscortFollow, updateLeaderPosition } from '../../../src/game/npc/escort/follow.js';
import { findEscortPath, generateEscortFollowPath } from '../../../src/game/npc/escort/path.js';
import { setProtectionMode, getProtectionState, findNearbyThreats, engageThreat } from '../../../src/game/npc/escort/protect.js';
import { cancelEscort, cancelByNpcId } from '../../../src/game/npc/escort/cancel.js';

describe('GAME-NPC-ESCORT-R001 — Escort assignment', () => {
  it('should assign an escort task', () => {
    const escort = assignEscortTask('escort-1', 'player-1', 'quest');
    expect(escort).toBeDefined();
    expect(escort.escortNpcId).toBe('escort-1');
    expect(escort.escortedNpcId).toBe('player-1');
  });

  it('should get active escorts', () => {
    assignEscortTask('escort-a', 'player-a', 'mission');
    const active = getActiveEscorts();
    expect(active.length).toBeGreaterThan(0);
  });

  it('should deactivate escort', () => {
    const escort = assignEscortTask('escort-deact', 'player-deact', 'test');
    deactivateEscort(escort.sessionId);
  });
});

describe('GAME-NPC-ESCORT-R002 — Escort following', () => {
  it('should make NPC follow player', () => {
    const state = followPlayer('escort-follow', { x: 10, y: 10 }, 3);
    expect(state).toBeDefined();
    expect(state.followerNpcId).toBe('escort-follow');
  });

  it('should check if following', () => {
    followPlayer('follow-check', { x: 5, y: 5 });
    expect(isFollowing('follow-check')).toBe(true);
  });

  it('should stop escort follow', () => {
    followPlayer('follow-stop', { x: 0, y: 0 });
    stopEscortFollow('follow-stop');
    expect(isFollowing('follow-stop')).toBe(false);
  });

  it('should update leader position', () => {
    followPlayer('follow-update', { x: 0, y: 0 });
    updateLeaderPosition('follow-update', { x: 100, y: 100 });
  });
});

describe('GAME-NPC-ESCORT-R003 — Escort pathfinding', () => {
  it('should find escort path', () => {
    const path = findEscortPath({ x: 0, y: 0 }, { x: 10, y: 10 });
    expect(path.valid).toBe(true);
    expect(path.waypoints.length).toBeGreaterThan(0);
  });

  it('should generate follow path with offset', () => {
    const waypoints = [{ x: 0, y: 0 }, { x: 5, y: 5 }];
    const followPath = generateEscortFollowPath({ x: 0, y: 0 }, { x: 1, y: 1 }, waypoints);
    expect(followPath).toHaveLength(2);
  });
});

describe('GAME-NPC-ESCORT-R004 — Escort protection', () => {
  it('should set protection mode', () => {
    setProtectionMode('escort-prot', 'active');
    const state = getProtectionState('escort-prot');
    expect(state?.mode).toBe('active');
  });

  it('should find nearby threats', () => {
    setProtectionMode('escort-threat', 'aggressive');
    const threats = findNearbyThreats('escort-threat', { x: 0, y: 0, z: 0 }, [
      { id: 'threat-1', position: { x: 2, y: 2, z: 0 } },
      { id: 'threat-2', position: { x: 100, y: 100, z: 0 } },
    ]);
    expect(threats).toContain('threat-1');
    expect(threats).not.toContain('threat-2');
  });

  it('should engage threat', () => {
    setProtectionMode('escort-engage', 'active');
    engageThreat('escort-engage', 'threat-1');
  });
});

describe('GAME-NPC-ESCORT-R005 — Escort cancellation', () => {
  it('should cancel escort', () => {
    const escort = assignEscortTask('escort-cancel', 'player-cancel', 'test');
    const result = cancelEscort(escort.sessionId);
    expect(result.successfullyCancelled).toBe(true);
  });

  it('should cancel by NPC ID', () => {
    assignEscortTask('escort-bycancel', 'player-cancel-b', 'test');
    const results = cancelByNpcId('escort-bycancel');
    expect(results.length).toBeGreaterThanOrEqual(1);
  });
});
