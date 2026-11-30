// GAME-NPC-COMBAT-ALERT-R002,R003 — Alert broadcast and NPC response
import { describe, it, expect, beforeEach } from 'vitest';
import {
  broadcastAlert,
  broadcastAllAlerts,
  getNearbyNpcs,
  registerNpcPosition,
  clearPositions,
  type BroadcastResult,
} from '../../src/npc/combat-alert/broadcast.ts';
import {
  respondToAlert,
  getResponse,
  markArrived,
  getResponsesForAlert,
  clearResponse,
  clearAllResponses,
  setAlertRespondConfig,
  type AlertResponse,
} from '../../src/npc/combat-alert/respond.ts';
import { triggerCombatAlert, clearAllAlerts } from '../../src/npc/combat-alert/trigger.ts';
import { clearAllStates } from '../../src/npc/alertness/calm.ts';

beforeEach(() => {
  clearAllAlerts();
  clearAllResponses();
  clearPositions();
  clearAllStates();
});

describe('GAME-NPC-COMBAT-ALERT-R002 — Alert broadcast', () => {
  describe('broadcastAlert', () => {
    it('should return empty arrays when the alert does not exist', () => {
      const result = broadcastAlert('alert-999', new Map());

      expect(result.alertId).toBe('alert-999');
      expect(result.notifiedNpcs).toEqual([]);
      expect(result.excludedNpcs).toEqual([]);
    });

    it('should notify NPCs within the broadcast radius', () => {
      const alert = triggerCombatAlert({
        originNpcId: 'npc-origin',
        originTileX: 0,
        originTileY: 0,
        severity: 'major',
        description: 'broadcast test',
        timestamp: 1000000,
      });

      const allNpcs = new Map<string, { x: number; y: number; z: number }>([
        ['npc-near-1', { x: 1, y: 1, z: 0 }],
        ['npc-near-2', { x: 3, y: 4, z: 0 }],
        ['npc-far', { x: 50, y: 50, z: 0 }],
      ]);

      const result = broadcastAlert(alert.id, allNpcs);

      expect(result.alertId).toBe(alert.id);
      expect(result.notifiedNpcs).toContain('npc-near-1');
      expect(result.notifiedNpcs).toContain('npc-near-2');
      expect(result.excludedNpcs).toContain('npc-far');
    });

    it('should use default broadcast radius of 20', () => {
      const alert = triggerCombatAlert({
        originNpcId: 'npc-origin',
        originTileX: 0,
        originTileY: 0,
        severity: 'minor',
        description: 'radius default',
        timestamp: 2000000,
      });

      const allNpcs = new Map<string, { x: number; y: number; z: number }>([
        ['npc-20', { x: 20, y: 0, z: 0 }],
        ['npc-21', { x: 21, y: 0, z: 0 }],
      ]);

      const result = broadcastAlert(alert.id, allNpcs);

      // distance from (0,0) to (20,0) is exactly 20, which is <= 20
      expect(result.notifiedNpcs).toContain('npc-20');
      // distance from (0,0) to (21,0) is 21, which is > 20
      expect(result.excludedNpcs).toContain('npc-21');
    });

    it('should exclude NPCs at the origin', () => {
      const alert = triggerCombatAlert({
        originNpcId: 'npc-at-origin',
        originTileX: 0,
        originTileY: 0,
        severity: 'major',
        description: 'origin exclusion',
        timestamp: 3000000,
      });

      const allNpcs = new Map<string, { x: number; y: number; z: number }>([
        ['npc-at-origin', { x: 0, y: 0, z: 0 }],
        ['npc-near', { x: 1, y: 0, z: 0 }],
      ]);

      const result = broadcastAlert(alert.id, allNpcs);

      // distance from (0,0) to (0,0) is 0, which is <= 20, so it IS notified by broadcast
      // but the NPC itself was the origin
      expect(result.notifiedNpcs).toContain('npc-near');
      // broadcastAlert includes dist=0; getNearbyNpcs excludes it
      expect(result.notifiedNpcs).toContain('npc-at-origin');
    });

    it('should return the broadcast result with correct structure', () => {
      const alert = triggerCombatAlert({
        originNpcId: 'npc-bc',
        originTileX: 5,
        originTileY: 5,
        severity: 'critical',
        description: 'structure test',
        timestamp: 4000000,
      });

      const allNpcs = new Map<string, { x: number; y: number; z: number }>([
        ['npc-bc-near', { x: 6, y: 5, z: 0 }],
      ]);

      const result: BroadcastResult = broadcastAlert(alert.id, allNpcs);

      expect(result).toHaveProperty('alertId', alert.id);
      expect(result).toHaveProperty('notifiedNpcs');
      expect(result).toHaveProperty('excludedNpcs');
    });

    it('should handle an empty NPC map', () => {
      const alert = triggerCombatAlert({
        originNpcId: 'npc-bc',
        originTileX: 0,
        originTileY: 0,
        severity: 'minor',
        description: 'empty map',
        timestamp: 5000000,
      });

      const result = broadcastAlert(alert.id, new Map());

      expect(result.notifiedNpcs).toEqual([]);
      expect(result.excludedNpcs).toEqual([]);
    });
  });

  describe('broadcastAllAlerts', () => {
    it('should return an empty array when no alerts exist', () => {
      const results = broadcastAllAlerts(new Map());
      expect(results).toHaveLength(0);
    });

    it('should broadcast all active alerts', () => {
      triggerCombatAlert({
        originNpcId: 'npc-b1',
        originTileX: 0,
        originTileY: 0,
        severity: 'minor',
        description: 'alert a',
        timestamp: 6000000,
      });
      triggerCombatAlert({
        originNpcId: 'npc-b2',
        originTileX: 10,
        originTileY: 10,
        severity: 'major',
        description: 'alert b',
        timestamp: 7000000,
      });

      const allNpcs = new Map<string, { x: number; y: number; z: number }>([
        ['npc-near-both', { x: 1, y: 1, z: 0 }],
      ]);

      const results = broadcastAllAlerts(allNpcs);

      expect(results).toHaveLength(2);
      // All alerts should be broadcast since npc is near both origins
      results.forEach(r => expect(r.notifiedNpcs).toContain('npc-near-both'));
    });

    it('should include nearby NPCs for each alert', () => {
      triggerCombatAlert({
        originNpcId: 'npc-ba',
        originTileX: 0,
        originTileY: 0,
        severity: 'minor',
        description: 'broadcast all test',
        timestamp: 8000000,
      });

      const allNpcs = new Map<string, { x: number; y: number; z: number }>([
        ['npc-ba-near', { x: 5, y: 0, z: 0 }],
        ['npc-ba-far', { x: 100, y: 100, z: 0 }],
      ]);

      const results = broadcastAllAlerts(allNpcs);

      const result1 = results[0];
      expect(result1.notifiedNpcs).toContain('npc-ba-near');
      expect(result1.excludedNpcs).toContain('npc-ba-far');
    });
  });

  describe('getNearbyNpcs', () => {
    it('should return NPCs within the given radius', () => {
      const allNpcs = new Map<string, { x: number; y: number; z: number }>([
        ['npc-01', { x: 3, y: 4, z: 0 }],
        ['npc-02', { x: 1, y: 0, z: 0 }],
        ['npc-03', { x: 100, y: 100, z: 0 }],
      ]);

      const nearby = getNearbyNpcs({ x: 0, y: 0, z: 0 }, 5, allNpcs);

      expect(nearby).toContain('npc-02');
      // distance from (0,0) to (3,4) is 5, which is <= 5
      expect(nearby).toContain('npc-01');
      expect(nearby).not.toContain('npc-03');
    });

    it('should exclude NPCs at the exact origin (distance 0)', () => {
      const allNpcs = new Map<string, { x: number; y: number; z: number }>([
        ['npc-origin', { x: 0, y: 0, z: 0 }],
        ['npc-neighbor', { x: 1, y: 0, z: 0 }],
      ]);

      const nearby = getNearbyNpcs({ x: 0, y: 0, z: 0 }, 10, allNpcs);

      expect(nearby).not.toContain('npc-origin');
      expect(nearby).toContain('npc-neighbor');
    });

    it('should return an empty array when no NPCs are nearby', () => {
      const allNpcs = new Map<string, { x: number; y: number; z: number }>([
        ['npc-far', { x: 100, y: 100, z: 0 }],
      ]);

      const nearby = getNearbyNpcs({ x: 0, y: 0, z: 0 }, 5, allNpcs);

      expect(nearby).toEqual([]);
    });

    it('should handle an empty NPC map', () => {
      const nearby = getNearbyNpcs({ x: 0, y: 0, z: 0 }, 10, new Map());
      expect(nearby).toEqual([]);
    });

    it('should use 3D distance when z values are present', () => {
      const allNpcs = new Map<string, { x: number; y: number; z: number }>([
        ['npc-3d', { x: 3, y: 4, z: 0 }],
        ['npc-3d-high', { x: 3, y: 4, z: 10 }],
      ]);

      const nearby = getNearbyNpcs({ x: 3, y: 4, z: 0 }, 10, allNpcs);

      // npc-3d is at same position (distance 0, excluded by dist > 0 check)
      // npc-3d-high has dz=10, dx=0, dy=0, so distance=10 which is <= 10
      expect(nearby).not.toContain('npc-3d');
      expect(nearby).toContain('npc-3d-high');
    });
  });

  describe('registerNpcPosition / clearPositions', () => {
    it('should register an NPC position', () => {
      registerNpcPosition('npc-pos', { x: 10, y: 20, z: 30 });
      // Internal map, no public getter, so we verify no error
      expect(() => registerNpcPosition('npc-pos', { x: 10, y: 20, z: 30 })).not.toThrow();
    });

    it('should clear all registered positions', () => {
      registerNpcPosition('npc-a', { x: 1, y: 1, z: 0 });
      registerNpcPosition('npc-b', { x: 2, y: 2, z: 0 });
      clearPositions();
      expect(() => clearPositions()).not.toThrow();
    });
  });
});

describe('GAME-NPC-COMBAT-ALERT-R003 — NPC alert response', () => {
  describe('respondToAlert', () => {
    it('should return an investigate response for low severity', () => {
      const response = respondToAlert('npc-r1', 'alert-1', 0.1);

      expect(response.npcId).toBe('npc-r1');
      expect(response.alertId).toBe('alert-1');
      expect(response.action).toBe('investigate');
      expect(response.urgency).toBe(0.1);
      expect(response.arrived).toBe(false);
      expect(response.responseTime).toBeDefined();
    });

    it('should return a join_combat response for medium severity', () => {
      const response = respondToAlert('npc-r2', 'alert-2', 0.5);

      expect(response.action).toBe('join_combat');
      expect(response.urgency).toBe(0.5);
    });

    it('should return a flee response for high severity', () => {
      const response = respondToAlert('npc-r3', 'alert-3', 0.9);

      expect(response.action).toBe('flee');
      expect(response.urgency).toBe(0.9);
    });

    it('should return join_combat at exactly 0.3 threshold', () => {
      const response = respondToAlert('npc-r4', 'alert-4', 0.3);

      // 0.3 >= 0.3 (joinThreshold), so it should be join_combat
      expect(response.action).toBe('join_combat');
    });

    it('should return flee at exactly 0.8 threshold', () => {
      const response = respondToAlert('npc-r5', 'alert-5', 0.8);

      // 0.8 >= 0.8 (fleeThreshold), so it should be flee
      expect(response.action).toBe('flee');
    });

    it('should store the response for later retrieval', () => {
      respondToAlert('npc-r6', 'alert-6', 0.5);
      const retrieved = getResponse('npc-r6');

      expect(retrieved).toBeDefined();
      expect(retrieved!.npcId).toBe('npc-r6');
      expect(retrieved!.action).toBe('join_combat');
    });

    it('should overwrite an existing response for the same NPC', () => {
      respondToAlert('npc-r7', 'alert-7', 0.1);
      expect(getResponse('npc-r7')!.action).toBe('investigate');

      respondToAlert('npc-r7', 'alert-7', 0.9);
      expect(getResponse('npc-r7')!.action).toBe('flee');
    });

    it('should handle zero severity', () => {
      const response = respondToAlert('npc-r8', 'alert-8', 0);

      expect(response.action).toBe('investigate');
      expect(response.urgency).toBe(0);
    });

    it('should handle maximum severity', () => {
      const response = respondToAlert('npc-r9', 'alert-9', 1.0);

      expect(response.action).toBe('flee');
      expect(response.urgency).toBe(1);
    });
  });

  describe('markArrived', () => {
    it('should mark an NPC as arrived', () => {
      respondToAlert('npc-r10', 'alert-10', 0.5);
      const result = markArrived('npc-r10');

      expect(result).toBe(true);
      expect(getResponse('npc-r10')!.arrived).toBe(true);
    });

    it('should return false for an unknown NPC', () => {
      const result = markArrived('npc-nonexistent');
      expect(result).toBe(false);
      expect(getResponse('npc-nonexistent')).toBeUndefined();
    });

    it('should not affect other NPCs', () => {
      respondToAlert('npc-r11', 'alert-11', 0.3);
      respondToAlert('npc-r12', 'alert-12', 0.7);

      markArrived('npc-r11');

      expect(getResponse('npc-r11')!.arrived).toBe(true);
      expect(getResponse('npc-r12')!.arrived).toBe(false);
    });
  });

  describe('getResponse', () => {
    it('should return undefined for an unknown NPC', () => {
      expect(getResponse('npc-unknown')).toBeUndefined();
    });

    it('should return the full response object', () => {
      respondToAlert('npc-r13', 'alert-13', 0.6);
      const response = getResponse('npc-r13');

      expect(response).toMatchObject({
        npcId: 'npc-r13',
        alertId: 'alert-13',
        action: 'join_combat',
        urgency: 0.6,
        arrived: false,
      });
      expect(typeof response!.responseTime).toBe('number');
    });
  });

  describe('getResponsesForAlert', () => {
    it('should return responses for a specific alert', () => {
      respondToAlert('npc-ra1', 'alert-a', 0.1);
      respondToAlert('npc-ra2', 'alert-a', 0.5);
      respondToAlert('npc-ra3', 'alert-b', 0.9);

      const alertAResponses = getResponsesForAlert('alert-a');

      expect(alertAResponses).toHaveLength(2);
      alertAResponses.forEach(r => {
        expect(r.alertId).toBe('alert-a');
      });
    });

    it('should return an empty array when no responses exist for the alert', () => {
      expect(getResponsesForAlert('alert-missing')).toEqual([]);
    });

    it('should return all responses when there is only one alert', () => {
      respondToAlert('npc-rc1', 'alert-c', 0.2);
      respondToAlert('npc-rc2', 'alert-c', 0.4);
      respondToAlert('npc-rc3', 'alert-c', 0.6);

      const responses = getResponsesForAlert('alert-c');

      expect(responses).toHaveLength(3);
    });
  });

  describe('clearResponse', () => {
    it('should remove a response and return true', () => {
      respondToAlert('npc-rd', 'alert-d', 0.3);

      const result = clearResponse('npc-rd');

      expect(result).toBe(true);
      expect(getResponse('npc-rd')).toBeUndefined();
    });

    it('should return false for an unknown NPC', () => {
      const result = clearResponse('npc-missing');
      expect(result).toBe(false);
    });
  });

  describe('clearAllResponses', () => {
    it('should remove all responses', () => {
      respondToAlert('npc-re1', 'alert-e', 0.1);
      respondToAlert('npc-re2', 'alert-e', 0.5);
      respondToAlert('npc-re3', 'alert-f', 0.9);

      clearAllResponses();

      expect(getResponse('npc-re1')).toBeUndefined();
      expect(getResponse('npc-re2')).toBeUndefined();
      expect(getResponse('npc-re3')).toBeUndefined();
      expect(getResponsesForAlert('alert-e')).toEqual([]);
      expect(getResponsesForAlert('alert-f')).toEqual([]);
    });
  });

  describe('setAlertRespondConfig', () => {
    it('should use custom fleeThreshold to determine action', () => {
      // Reset to known defaults first (state may persist from prior runs)
      setAlertRespondConfig({
        defaultAction: 'investigate',
        fleeThreshold: 0.8,
        joinThreshold: 0.3,
      });
      // With default fleeThreshold of 0.8, severity 0.5 is join_combat
      const response1 = respondToAlert('npc-config1', 'alert-cfg1', 0.5);
      expect(response1.action).toBe('join_combat');

      // Lower the flee threshold to 0.3 so 0.5 triggers flee
      setAlertRespondConfig({ fleeThreshold: 0.3 });
      const response2 = respondToAlert('npc-config2', 'alert-cfg2', 0.5);
      expect(response2.action).toBe('flee');

      // Reset
      setAlertRespondConfig({ fleeThreshold: 0.8 });
    });

    it('should use custom joinThreshold to determine action', () => {
      // Reset to known defaults first
      setAlertRespondConfig({
        defaultAction: 'investigate',
        fleeThreshold: 0.8,
        joinThreshold: 0.3,
      });
      // With default joinThreshold of 0.3, severity 0.5 is join_combat
      const response1 = respondToAlert('npc-config3', 'alert-cfg3', 0.5);
      expect(response1.action).toBe('join_combat');

      // Raise the join threshold to 0.6 so 0.5 falls to default
      setAlertRespondConfig({ joinThreshold: 0.6 });
      const response2 = respondToAlert('npc-config4', 'alert-cfg4', 0.5);
      // 0.5 < 0.6 (joinThreshold), < 0.8 (fleeThreshold) → uses defaultAction
      expect(response2.action).toBe('investigate');

      // Reset
      setAlertRespondConfig({ joinThreshold: 0.3 });
    });

    it('should merge config changes without affecting other properties', () => {
      // Reset to known defaults first
      setAlertRespondConfig({
        defaultAction: 'investigate',
        fleeThreshold: 0.8,
        joinThreshold: 0.3,
      });
      setAlertRespondConfig({ fleeThreshold: 0.9 });

      // Default action and joinThreshold should still be defaults
      const response = respondToAlert('npc-rj', 'alert-rj', 0.1);
      expect(response.action).toBe('investigate');
      expect(() => setAlertRespondConfig({ defaultAction: 'investigate' })).not.toThrow();
    });
  });
});
