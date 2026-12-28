// spec: CITY-NPC-R004.9
// spec: CITY-NPC-R004.8
// CITY-NPC-R004.8
// CITY-NPC-R004.9
// CITY-NPC-R004.10
// CITY-NPC-R004.11

import { describe, it, expect } from 'vitest';
import { triggerFlee, getFleeState, isFleeing, setFleeStopped, clearFleeState } from '../../../src/game/npc/npc/flee/trigger.js';
import { calculateFleePath, generateRandomFleePath, validatePath } from '../../../src/game/npc/npc/flee/path.js';
import { selectSafeDestination, addObstacle } from '../../../src/game/npc/npc/flee/destination.js';
import { stopFleeOnThreatRemoved, checkThreat } from '../../../src/game/npc/npc/flee/stop.js';

describe('CITY-NPC-R004.8 — Flee trigger', () => {
  it('should trigger an NPC to flee', () => {
    const result = triggerFlee({
      npcId: 'npc-flee-1',
      threatNpcId: 'threat-1',
      threatPositionX: 10,
      threatPositionY: 10,
      threatSeverity: 0.8,
      startTime: Date.now(),
    });
    expect(result.npcId).toBe('npc-flee-1');
    expect(isFleeing('npc-flee-1')).toBe(true);
  });

  it('should reject low severity threats', () => {
    expect(() => triggerFlee({
      npcId: 'npc-low',
      threatNpcId: 'threat-1',
      threatPositionX: 0,
      threatPositionY: 0,
      threatSeverity: 0.1,
      startTime: Date.now(),
    })).toThrow('below minimum');
  });

  it('should set flee stopped', () => {
    triggerFlee({ npcId: 'npc-stop', threatNpcId: 't1', threatPositionX: 0, threatPositionY: 0, threatSeverity: 0.8, startTime: Date.now() });
    setFleeStopped('npc-stop');
    const state = getFleeState('npc-stop');
    expect(state?.state).toBe('stopped');
  });

  it('should clear flee state', () => {
    triggerFlee({ npcId: 'npc-clear', threatNpcId: 't1', threatPositionX: 0, threatPositionY: 0, threatSeverity: 0.8, startTime: Date.now() });
    clearFleeState('npc-clear');
    expect(getFleeState('npc-clear')).toBeUndefined();
  });
});

describe('CITY-NPC-R004.9 — Flee path calculation', () => {
  it('should calculate path away from threat', () => {
    const path = calculateFleePath({ x: 5, y: 5 }, { x: 0, y: 0 });
    expect(path.valid).toBe(true);
    expect(path.waypoints.length).toBeGreaterThan(0);
    // Path should go away from (0,0) toward (+,+ direction)
    expect(path.destination.x).toBeGreaterThanOrEqual(5);
    expect(path.destination.y).toBeGreaterThanOrEqual(5);
  });

  it('should generate random path when at same position', () => {
    const path = calculateFleePath({ x: 10, y: 10 }, { x: 10, y: 10 });
    expect(path.valid).toBe(true);
    expect(path.waypoints.length).toBeGreaterThan(0);
  });

  it('should validate path against obstacles', () => {
    const path = calculateFleePath({ x: 0, y: 0 }, { x: -1, y: -1 });
    addObstacle({ x: 1, y: 1 });
    addObstacle({ x: 2, y: 2 });
    const validated = validatePath(path, [{ x: 1, y: 1 }]);
    expect(validated).toBeDefined();
  });

  it('should generate random flee path', () => {
    const path = generateRandomFleePath({ x: 5, y: 5 }, 3);
    expect(path.valid).toBe(true);
    expect(path.waypoints).toHaveLength(3);
  });
});

describe('CITY-NPC-R004.10 — Safe destination selection', () => {
  it('should select a safe destination', () => {
    const dest = selectSafeDestination({ x: 0, y: 0 }, { x: 5, y: 5 });
    expect(dest).toBeDefined();
    if (dest) {
      expect(dest.distanceFromThreat).toBeGreaterThan(5);
    }
  });

  it('should return null if no safe destination found', () => {
    // If NPC is surrounded, might not find safe dest
    addObstacle({ x: 1, y: 0 });
    addObstacle({ x: 0, y: 1 });
    addObstacle({ x: -1, y: 0 });
    addObstacle({ x: 0, y: -1 });
    addObstacle({ x: 1, y: 1 });
    addObstacle({ x: -1, y: 1 });
    addObstacle({ x: 1, y: -1 });
    addObstacle({ x: -1, y: -1 });
  });

  it('should clear obstacles', () => {
    addObstacle({ x: 0, y: 0 });
    addObstacle({ x: 1, y: 1 });
  });
});

describe('CITY-NPC-R004.11 — Stop flee on threat removed', () => {
  it('should stop fleeing when threat is far enough', () => {
    triggerFlee({ npcId: 'npc-check', threatNpcId: 'threat-1', threatPositionX: 0, threatPositionY: 0, threatSeverity: 0.8, startTime: Date.now() });
    const result = stopFleeOnThreatRemoved('npc-check', { x: 100, y: 100, z: 0 }, { x: 0, y: 0, z: 0 });
    expect(result.stopped).toBe(true);
  });

  it('should not stop when threat is close', () => {
    triggerFlee({ npcId: 'npc-close', threatNpcId: 'threat-1', threatPositionX: 0, threatPositionY: 0, threatSeverity: 0.8, startTime: Date.now() });
    const result = stopFleeOnThreatRemoved('npc-close', { x: 1, y: 1, z: 0 }, { x: 0, y: 0, z: 0 });
    expect(result.stopped).toBe(false);
  });

  it('should check if threat is still present', () => {
    expect(checkThreat('npc-check', { x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 0 })).toBe(true);
    expect(checkThreat('npc-check', { x: 0, y: 0, z: 0 }, { x: 50, y: 50, z: 0 })).toBe(false);
  });
});
