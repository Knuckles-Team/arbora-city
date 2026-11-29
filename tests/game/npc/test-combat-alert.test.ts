// GAME-NPC-COMBAT-ALERT-R001
// GAME-NPC-COMBAT-ALERT-R002
// GAME-NPC-COMBAT-ALERT-R003

import { describe, it, expect } from 'vitest';
import { triggerCombatAlert, acknowledgeAlert, getActiveAlert, getAllActiveAlerts, clearAllAlerts } from '../../../src/game/npc/combat-alert/trigger.js';
import { broadcastAlert, getNearbyNpcs, registerNpcPosition } from '../../../src/game/npc/combat-alert/broadcast.js';
import { respondToAlert, getResponse, markArrived, getResponsesForAlert, clearResponse } from '../../../src/game/npc/combat-alert/respond.js';

describe('GAME-NPC-COMBAT-ALERT-R001 — Combat alert trigger', () => {
  beforeEach(() => clearAllAlerts());

  it('should trigger a combat alert', () => {
    const alert = triggerCombatAlert({
      originNpcId: 'npc-1',
      originTileX: 10,
      originTileY: 10,
      severity: 'major',
      description: 'Attack detected!',
      timestamp: Date.now(),
    });
    expect(alert.id).toBeDefined();
    expect(alert.severity).toBe('major');
    expect(alert.acknowledged).toBe(false);
  });

  it('should acknowledge an alert', () => {
    const alert = triggerCombatAlert({
      originNpcId: 'npc-1',
      originTileX: 5,
      originTileY: 5,
      severity: 'minor',
      description: 'Sight',
      timestamp: Date.now(),
    });
    acknowledgeAlert(alert.id);
    const updated = getActiveAlert(alert.id);
    expect(updated?.acknowledged).toBe(true);
  });

  it('should return all active alerts', () => {
    triggerCombatAlert({ originNpcId: 'a', originTileX: 0, originTileY: 0, severity: 'minor', description: 'd', timestamp: Date.now() });
    triggerCombatAlert({ originNpcId: 'b', originTileX: 1, originTileY: 1, severity: 'critical', description: 'd2', timestamp: Date.now() });
    const alerts = getAllActiveAlerts();
    expect(alerts.length).toBe(2);
  });
});

describe('GAME-NPC-COMBAT-ALERT-R002 — Alert broadcast', () => {
  it('should broadcast to nearby NPCs', () => {
    const alert = triggerCombatAlert({ originNpcId: 'origin', originTileX: 10, originTileY: 10, severity: 'major', description: 'test', timestamp: Date.now() });

    const nearby = new Map<string, { x: number; y: number; z: number }>([
      ['close-1', { x: 11, y: 11, z: 0 }],
      ['close-2', { x: 12, y: 12, z: 0 }],
      ['far-1', { x: 100, y: 100, z: 0 }],
    ]);

    const result = broadcastAlert(alert.id, nearby);
    expect(result.notifiedNpcs).toContain('close-1');
    expect(result.notifiedNpcs).toContain('close-2');
  });

  it('should get nearby NPCs by radius', () => {
    const all = new Map<string, { x: number; y: number; z: number }>([
      ['npc-1', { x: 5, y: 5, z: 0 }],
      ['npc-2', { x: 20, y: 20, z: 0 }],
      ['npc-3', { x: 100, y: 0, z: 0 }],
    ]);
    const nearby = getNearbyNpcs({ x: 10, y: 10, z: 0 }, 15, all);
    expect(nearby).toContain('npc-1');
    expect(nearby).toContain('npc-2');
    expect(nearby).not.toContain('npc-3');
  });
});

describe('GAME-NPC-COMBAT-ALERT-R003 — Alert response', () => {
  it('should respond to alert with appropriate action', () => {
    const response = respondToAlert('npc-seek', 'alert-1', 0.5);
    expect(response).toBeDefined();
    expect(response.npcId).toBe('npc-seek');
    expect(response.action).toBe('investigate');
  });

  it('should flee for high severity', () => {
    const response = respondToAlert('npc-flee', 'alert-1', 0.9);
    expect(response.action).toBe('flee');
  });

  it('should join combat for medium-high severity', () => {
    const response = respondToAlert('npc-join', 'alert-1', 0.5);
    // At 0.5, with default thresholds (fleeThreshold: 0.8, joinThreshold: 0.3),
    // 0.5 is between 0.3 and 0.8 so it should be join_combat
    expect(response.action).toBe('join_combat');
  });

  it('should mark response as arrived', () => {
    const response = respondToAlert('npc-arrive', 'alert-1', 0.5);
    expect(markArrived('npc-arrive')).toBe(true);
  });

  it('should clear response', () => {
    respondToAlert('npc-clear', 'alert-1', 0.5);
    expect(clearResponse('npc-clear')).toBe(true);
    expect(getResponse('npc-clear')).toBeUndefined();
  });
});
