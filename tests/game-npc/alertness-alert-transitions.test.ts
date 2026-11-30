// GAME-NPC-ALERTNESS-R002,R004 — Alert state and calm-to-alert transitions
import { describe, it, expect } from 'vitest';
import {
  setAlertState,
  getAlertLevel,
  isAlert,
  type AlertState,
} from '../../src/npc/alertness/alert.ts';
import {
  transitionCalmToAlert,
  type ThreatTransition,
} from '../../src/npc/alertness/trans-calms-alert.ts';
import { setCalmState, clearState, clearAllStates, getState } from '../../src/npc/alertness/calm.ts';

describe('GAME-NPC-ALERTNESS-R002 — Alert state management', () => {
  describe('setAlertState', () => {
    it('should create an alert state with defaults', () => {
      const state = setAlertState('npc-1');

      expect(state.npcId).toBe('npc-1');
      expect(state.level).toBe(50);
      expect(state.status).toBe('watchful');
      expect(state.triggeredBy).toBe('sight');
      expect(state.timestamp).toBeDefined();
    });

    it('should create a concerned state at level 20', () => {
      const state = setAlertState('npc-2', 20);

      expect(state.level).toBe(20);
      expect(state.status).toBe('concerned');
    });

    it('should create a watchful state at level 50', () => {
      const state = setAlertState('npc-3', 50);

      expect(state.level).toBe(50);
      expect(state.status).toBe('watchful');
    });

    it('should create a danger state at level above 70', () => {
      const state = setAlertState('npc-4', 85);

      expect(state.level).toBe(85);
      expect(state.status).toBe('danger');
    });

    it('should clamp level to 0 when given a negative value', () => {
      const state = setAlertState('npc-5', -50);

      expect(state.level).toBe(0);
      expect(state.status).toBe('concerned');
    });

    it('should clamp level to 100 when given a value above 100', () => {
      const state = setAlertState('npc-6', 200);

      expect(state.level).toBe(100);
      expect(state.status).toBe('danger');
    });

    it('should update existing calm state to alert', () => {
      setCalmState('npc-7', 10);
      const existing = getState('npc-7');

      expect(existing).toBeDefined();
      expect(existing!.status).toBe('peaceful');

      setAlertState('npc-7', 75, 'sound');

      const updated = getState('npc-7');
      expect(updated!.level).toBe(75);
      expect(updated!.status).toBe('danger');
    });

    it('should return a fresh state object', () => {
      const state = setAlertState('npc-8', 40, 'hearing');

      expect(state).toMatchObject({
        npcId: 'npc-8',
        level: 40,
        triggeredBy: 'hearing',
      });
      expect(state.timestamp).toBeGreaterThan(0);
    });
  });

  describe('getAlertLevel', () => {
    it('should return the alert level for an alert NPC', () => {
      setCalmState('npc-9', 10); // provide existing state so setAlertState updates it
      setAlertState('npc-9', 75);
      expect(getAlertLevel('npc-9')).toBe(75);
    });

    it('should return 0 for an unset NPC', () => {
      clearState('npc-unknown');
      expect(getAlertLevel('npc-unknown')).toBe(0);
    });

    it('should return the current level after transition from calm', () => {
      setCalmState('npc-10', 20);
      transitionCalmToAlert('npc-10', 30);

      expect(getAlertLevel('npc-10')).toBe(50);
    });

    it('should return correct level at boundary values', () => {
      setCalmState('npc-11', 0);
      setAlertState('npc-11', 0);
      expect(getAlertLevel('npc-11')).toBe(0);

      setCalmState('npc-12', 100);
      setAlertState('npc-12', 100);
      expect(getAlertLevel('npc-12')).toBe(100);
    });
  });

  describe('isAlert', () => {
    it('should return true for an alert NPC', () => {
      setCalmState('npc-13', 10);
      setAlertState('npc-13', 50);
      expect(isAlert('npc-13')).toBe(true);
    });

    it('should return false for a calm NPC', () => {
      setCalmState('npc-14');
      expect(isAlert('npc-14')).toBe(false);
    });

    it('should return false for an unset NPC', () => {
      expect(isAlert('npc-nonexistent')).toBe(false);
    });

    it('should return true for concerned, watchful, and danger statuses', () => {
      setCalmState('npc-15', 10);
      setAlertState('npc-15', 20);
      expect(isAlert('npc-15')).toBe(true);

      setCalmState('npc-16', 10);
      setAlertState('npc-16', 50);
      expect(isAlert('npc-16')).toBe(true);

      setCalmState('npc-17', 10);
      setAlertState('npc-17', 85);
      expect(isAlert('npc-17')).toBe(true);
    });

    it('should return false after returning to calm', () => {
      setCalmState('npc-18', 10);
      setAlertState('npc-18', 75);
      expect(isAlert('npc-18')).toBe(true);

      setCalmState('npc-18', 10);
      expect(isAlert('npc-18')).toBe(false);
    });
  });
});

describe('GAME-NPC-ALERTNESS-R004 — Calm to alert transition', () => {
  describe('transitionCalmToAlert', () => {
    it('should transition a calm NPC to alert on threat', () => {
      setCalmState('npc-19', 10);
      const transition = transitionCalmToAlert('npc-19', 40);

      expect(transition.npcId).toBe('npc-19');
      expect(transition.fromLevel).toBe(10);
      expect(transition.toLevel).toBe(50);
      expect(transition.transitioned).toBe(true);
      expect(transition.triggeredBy).toBe('threat');
    });

    it('should use a custom trigger reason', () => {
      setCalmState('npc-20', 5);
      const transition = transitionCalmToAlert('npc-20', 20, 'combat');

      expect(transition.triggeredBy).toBe('combat');
      expect(transition.transitioned).toBe(true);
    });

    it('should transition even when threatLevel is zero (adds 0 to current)', () => {
      setCalmState('npc-21', 10);
      const transition = transitionCalmToAlert('npc-21', 0);

      // Source checks toLevel <= 0, but 10 + 0 = 10 > 0, so it transitions
      expect(transition.transitioned).toBe(true);
      expect(transition.toLevel).toBe(10);
      expect(transition.fromLevel).toBe(10);
    });

    it('should not transition when fromLevel plus threat would not increase', () => {
      // When fromLevel is 0 and threatLevel is 0, toLevel is 0, no transition
      const transition = transitionCalmToAlert('npc-21b', 0);

      expect(transition.transitioned).toBe(false);
      expect(transition.toLevel).toBe(0);
      expect(transition.fromLevel).toBe(0);
    });

    it('should cap toLevel at 100', () => {
      setCalmState('npc-22', 90);
      const transition = transitionCalmToAlert('npc-22', 50);

      expect(transition.toLevel).toBe(100);
      expect(transition.transitioned).toBe(true);
    });

    it('should set the alert state on the NPC after transition', () => {
      setCalmState('npc-23', 30);
      transitionCalmToAlert('npc-23', 60);

      expect(isAlert('npc-23')).toBe(true);
      expect(getAlertLevel('npc-23')).toBe(90);
      expect(getState('npc-23')!.status).toBe('danger');
    });

    it('should work when the NPC has no prior calm state', () => {
      const transition = transitionCalmToAlert('npc-24', 50);

      expect(transition.npcId).toBe('npc-24');
      expect(transition.fromLevel).toBe(0);
      expect(transition.toLevel).toBe(50);
      expect(transition.transitioned).toBe(true);
    });

    it('should update the NPC status to danger when transitioned high enough', () => {
      setCalmState('npc-25', 10);
      transitionCalmToAlert('npc-25', 65);

      const state = getState('npc-25');
      expect(state!.status).toBe('danger');
      expect(state!.level).toBe(75);
    });
  });
});
