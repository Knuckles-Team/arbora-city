// GAME-NPC-COMBAT-ALERT-R001 — Combat alert trigger
import { describe, it, expect, beforeEach } from 'vitest';
import {
  triggerCombatAlert,
  acknowledgeAlert,
  getActiveAlert,
  getAllActiveAlerts,
  clearAlert,
  clearAllAlerts,
  type AlertTriggerConfig,
  type CombatAlertContext,
} from '../../src/npc/combat-alert/trigger.ts';

beforeEach(() => {
  clearAllAlerts();
});

describe('GAME-NPC-COMBAT-ALERT-R001 — Combat alert trigger', () => {
  describe('triggerCombatAlert', () => {
    it('should create a combat alert with defaults', () => {
      const ctx: CombatAlertContext = {
        originNpcId: 'npc-1',
        originTileX: 10,
        originTileY: 20,
        severity: 'major',
        description: 'Combat started',
        timestamp: 1000000,
      };

      const alert = triggerCombatAlert(ctx);

      expect(alert.id).toMatch(/^alert-\d+$/);
      expect(alert.severity).toBe('major');
      expect(alert.originNpcId).toBe('npc-1');
      expect(alert.description).toBe('Combat started');
      expect(alert.originTile).toEqual({ x: 10, y: 20 });
      expect(alert.broadcastRadius).toBe(20);
      expect(alert.acknowledged).toBe(false);
      expect(alert.timestamp).toBe(1000000);
    });

    it('should increment the alert ID counter', () => {
      const ctx: CombatAlertContext = {
        originNpcId: 'npc-2',
        originTileX: 0,
        originTileY: 0,
        severity: 'minor',
        description: 'test',
        timestamp: 2000000,
      };

      const first = triggerCombatAlert(ctx);
      const second = triggerCombatAlert(ctx);

      // IDs should be different and incrementing
      const id1 = parseInt(first.id.replace('alert-', ''), 10);
      const id2 = parseInt(second.id.replace('alert-', ''), 10);
      expect(id2).toBe(id1 + 1);
    });

    it('should use current time when no timestamp is given', () => {
      const before = Date.now();
      const ctx: CombatAlertContext = {
        originNpcId: 'npc-3',
        originTileX: 5,
        originTileY: 5,
        severity: 'critical',
        description: 'No timestamp',
        timestamp: undefined as unknown as number,
      };

      const alert = triggerCombatAlert(ctx);

      expect(alert.timestamp).toBeGreaterThanOrEqual(before);
      expect(alert.timestamp).toBeLessThanOrEqual(Date.now());
    });

    it('should store the alert so it can be retrieved', () => {
      const ctx: CombatAlertContext = {
        originNpcId: 'npc-4',
        originTileX: 1,
        originTileY: 2,
        severity: 'minor',
        description: 'test alert',
        timestamp: 3000000,
      };

      const created = triggerCombatAlert(ctx);
      const retrieved = getActiveAlert(created.id);

      expect(retrieved).toBeDefined();
      expect(retrieved!.id).toBe(created.id);
      expect(retrieved!.originNpcId).toBe('npc-4');
    });

    it('should add the alert to the active alerts list', () => {
      const ctx: CombatAlertContext = {
        originNpcId: 'npc-5',
        originTileX: 100,
        originTileY: 200,
        severity: 'critical',
        description: 'big fight',
        timestamp: 4000000,
      };

      triggerCombatAlert(ctx);
      expect(getAllActiveAlerts()).toHaveLength(1);
    });

    it('should use default broadcast radius from config', () => {
      const ctx: CombatAlertContext = {
        originNpcId: 'npc-6',
        originTileX: 0,
        originTileY: 0,
        severity: 'major',
        description: 'default radius test',
        timestamp: 5000000,
      };

      const alert = triggerCombatAlert(ctx);
      expect(alert.broadcastRadius).toBe(20);
    });
  });

  describe('acknowledgeAlert', () => {
    it('should mark an alert as acknowledged', () => {
      const created = triggerCombatAlert({
        originNpcId: 'npc-7',
        originTileX: 0,
        originTileY: 0,
        severity: 'minor',
        description: 'ack test',
        timestamp: 6000000,
      });

      acknowledgeAlert(created.id);
      const alert = getActiveAlert(created.id);

      expect(alert!.acknowledged).toBe(true);
    });

    it('should be safe to call on a non-existent alert', () => {
      expect(() => acknowledgeAlert('alert-999')).not.toThrow();
      // No crash, no change
      expect(getActiveAlert('alert-999')).toBeUndefined();
    });

    it('should only affect the targeted alert', () => {
      const first = triggerCombatAlert({
        originNpcId: 'npc-8',
        originTileX: 0,
        originTileY: 0,
        severity: 'major',
        description: 'first',
        timestamp: 7000000,
      });
      const second = triggerCombatAlert({
        originNpcId: 'npc-9',
        originTileX: 1,
        originTileY: 1,
        severity: 'critical',
        description: 'second',
        timestamp: 8000000,
      });

      acknowledgeAlert(first.id);

      const firstAlert = getActiveAlert(first.id);
      const secondAlert = getActiveAlert(second.id);

      expect(firstAlert!.acknowledged).toBe(true);
      expect(secondAlert!.acknowledged).toBe(false);
    });
  });

  describe('getActiveAlert', () => {
    it('should return undefined for a non-existent alert', () => {
      expect(getActiveAlert('alert-999')).toBeUndefined();
    });

    it('should return the full alert object', () => {
      const created = triggerCombatAlert({
        originNpcId: 'npc-10',
        originTileX: 42,
        originTileY: 84,
        severity: 'critical',
        description: 'retrieval test',
        timestamp: 9000000,
      });

      const alert = getActiveAlert(created.id);

      expect(alert).toMatchObject({
        id: created.id,
        originNpcId: 'npc-10',
        severity: 'critical',
        description: 'retrieval test',
        originTile: { x: 42, y: 84 },
      });
    });
  });

  describe('getAllActiveAlerts', () => {
    it('should return an empty array when no alerts exist', () => {
      expect(getAllActiveAlerts()).toEqual([]);
    });

    it('should return all active alerts', () => {
      const ctx1: CombatAlertContext = {
        originNpcId: 'npc-11',
        originTileX: 0,
        originTileY: 0,
        severity: 'minor',
        description: 'first',
        timestamp: 10000000,
      };
      const ctx2: CombatAlertContext = {
        originNpcId: 'npc-12',
        originTileX: 1,
        originTileY: 1,
        severity: 'major',
        description: 'second',
        timestamp: 11000000,
      };
      const ctx3: CombatAlertContext = {
        originNpcId: 'npc-13',
        originTileX: 2,
        originTileY: 2,
        severity: 'critical',
        description: 'third',
        timestamp: 12000000,
      };

      triggerCombatAlert(ctx1);
      triggerCombatAlert(ctx2);
      triggerCombatAlert(ctx3);

      const alerts = getAllActiveAlerts();

      expect(alerts).toHaveLength(3);
      // IDs should be sequential since we created them in order after clearing
      const ids = alerts.map(a => parseInt(a.id.replace('alert-', ''), 10));
      expect(ids[1]).toBe(ids[0] + 1);
      expect(ids[2]).toBe(ids[0] + 2);
    });

    it('should return a readonly array', () => {
      triggerCombatAlert({
        originNpcId: 'npc-14',
        originTileX: 0,
        originTileY: 0,
        severity: 'minor',
        description: 'read-only',
        timestamp: 13000000,
      });

      const alerts = getAllActiveAlerts();
      // Array.from produces a new array each time, so mutating doesn't affect the source
      expect(() => {
        (alerts as unknown as Array<unknown>).push('mutate');
      }).not.toThrow();
      // Verify original still has one item
      expect(getAllActiveAlerts()).toHaveLength(1);
    });
  });

  describe('clearAlert', () => {
    it('should remove an existing alert', () => {
      const created = triggerCombatAlert({
        originNpcId: 'npc-15',
        originTileX: 0,
        originTileY: 0,
        severity: 'minor',
        description: 'clear test',
        timestamp: 14000000,
      });

      const removed = clearAlert(created.id);

      expect(removed).toBe(true);
      expect(getActiveAlert(created.id)).toBeUndefined();
      expect(getAllActiveAlerts()).toHaveLength(0);
    });

    it('should return false for a non-existent alert', () => {
      const removed = clearAlert('alert-999');
      expect(removed).toBe(false);
    });

    it('should not affect other alerts', () => {
      const first = triggerCombatAlert({
        originNpcId: 'npc-16',
        originTileX: 0,
        originTileY: 0,
        severity: 'minor',
        description: 'survive',
        timestamp: 15000000,
      });
      const second = triggerCombatAlert({
        originNpcId: 'npc-17',
        originTileX: 1,
        originTileY: 1,
        severity: 'major',
        description: 'clear one',
        timestamp: 16000000,
      });

      clearAlert(second.id);

      expect(getActiveAlert(first.id)).toBeDefined();
      expect(getActiveAlert(second.id)).toBeUndefined();
      expect(getAllActiveAlerts()).toHaveLength(1);
    });
  });

  describe('clearAllAlerts', () => {
    it('should remove all alerts', () => {
      triggerCombatAlert({
        originNpcId: 'npc-18',
        originTileX: 0,
        originTileY: 0,
        severity: 'minor',
        description: 'all clear',
        timestamp: 17000000,
      });
      triggerCombatAlert({
        originNpcId: 'npc-19',
        originTileX: 1,
        originTileY: 1,
        severity: 'critical',
        description: 'also cleared',
        timestamp: 18000000,
      });

      clearAllAlerts();

      expect(getAllActiveAlerts()).toHaveLength(0);
      expect(getActiveAlert('alert-999')).toBeUndefined();
    });

    it('should be safe to call when no alerts exist', () => {
      expect(() => clearAllAlerts()).not.toThrow();
      expect(getAllActiveAlerts()).toHaveLength(0);
    });
  });
});
