// GAME-ANTICHEAT-BEHAVIOR test — Behavior tracking
// spec: GAME-ANTICHEAT-BEHAVIOR-R001
import { describe, it, expect } from 'vitest';
import {
  createProfile,
  trackEvent,
  trackBatch,
  getRecentEvents,
  getEventsByType,
  getEventTypeCount,
  resetProfile,
  addFlag,
  MAX_PROFILE_EVENTS,
} from '../../src/anticheat/behavior';
import type { BehaviorEvent, BehaviorFlag } from '../../src/anticheat/behavior';

const now = Date.now();

describe('GAME-ANTICHEAT-BEHAVIOR-R001 — Behavior tracking', () => {
  describe('createProfile', () => {
    it('should create a profile with default thresholds', () => {
      const profile = createProfile('player-1');
      expect(profile.playerId).toBe('player-1');
      expect(profile.events).toEqual([]);
      expect(profile.flags).toEqual([]);
      expect(profile.lastUpdated).toBeDefined();
      expect(profile.thresholds.maxAimDeltaPerTick).toBe(15);
      expect(profile.thresholds.maxCombatEventsPerMinute).toBe(60);
      expect(profile.thresholds.maxPositionJumpsPerMinute).toBe(20);
      expect(profile.thresholds.maxInputRate).toBe(60);
      expect(profile.thresholds.minReactionTimeMs).toBe(150);
      expect(profile.thresholds.maxReactionTimeMs).toBe(500);
    });

    it('should merge custom thresholds', () => {
      const profile = createProfile('player-2', {
        maxAimDeltaPerTick: 30,
      });
      expect(profile.thresholds.maxAimDeltaPerTick).toBe(30);
      // Other thresholds should use defaults
      expect(profile.thresholds.maxCombatEventsPerMinute).toBe(60);
    });

    it('should create profile with all custom thresholds', () => {
      const customThresholds = {
        maxAimDeltaPerTick: 25,
        maxCombatEventsPerMinute: 120,
        maxPositionJumpsPerMinute: 10,
        maxInputRate: 30,
        minReactionTimeMs: 100,
        maxReactionTimeMs: 400,
      };
      const profile = createProfile('player-3', customThresholds);
      expect(profile.thresholds).toEqual(customThresholds);
    });
  });

  describe('trackEvent', () => {
    it('should add an event to the profile', () => {
      const profile = createProfile('player-1');
      const event: BehaviorEvent = {
        playerId: 'player-1',
        eventType: 'combat',
        details: { damage: 25 },
        timestamp: now,
        tick: 1,
      };
      const result = trackEvent(profile, event);
      expect(result.events).toHaveLength(1);
      expect(result.events[0]).toEqual(event);
    });

    it('should update lastUpdated on event', () => {
      const profile = createProfile('player-1');
      const event: BehaviorEvent = {
        playerId: 'player-1',
        eventType: 'combat',
        details: {},
        timestamp: now + 100,
        tick: 2,
      };
      trackEvent(profile, event);
      expect(profile.lastUpdated).toBe(now + 100);
    });

    it('should ignore events for wrong player', () => {
      const profile = createProfile('player-1');
      const event: BehaviorEvent = {
        playerId: 'player-2',
        eventType: 'combat',
        details: {},
        timestamp: now,
        tick: 1,
      };
      trackEvent(profile, event);
      expect(profile.events).toHaveLength(0);
    });

    it('should enforce maximum event count', () => {
      const profile = createProfile('player-1');
      for (let i = 0; i < MAX_PROFILE_EVENTS + 10; i++) {
        trackEvent(profile, {
          playerId: 'player-1',
          eventType: 'combat',
          details: {},
          timestamp: now + i,
          tick: i,
        });
      }
      expect(profile.events.length).toBeLessThanOrEqual(MAX_PROFILE_EVENTS);
      // Oldest events should be removed (FIFO)
      expect(profile.events[0].timestamp).toBeGreaterThan(now);
    });

    it('should return the same profile reference', () => {
      const profile = createProfile('player-1');
      const result = trackEvent(profile, {
        playerId: 'player-1',
        eventType: 'combat',
        details: {},
        timestamp: now,
        tick: 1,
      });
      expect(result).toBe(profile);
    });
  });

  describe('trackBatch', () => {
    it('should add multiple events', () => {
      const profile = createProfile('player-1');
      const events: BehaviorEvent[] = [
        { playerId: 'player-1', eventType: 'combat', details: {}, timestamp: now, tick: 1 },
        { playerId: 'player-1', eventType: 'movement', details: {}, timestamp: now + 100, tick: 2 },
        { playerId: 'player-1', eventType: 'input', details: {}, timestamp: now + 200, tick: 3 },
      ];
      trackBatch(profile, events);
      expect(profile.events).toHaveLength(3);
    });

    it('should respect MAX_PROFILE_EVENTS with batch', () => {
      const profile = createProfile('player-1');
      const events: BehaviorEvent[] = [];
      for (let i = 0; i < MAX_PROFILE_EVENTS + 50; i++) {
        events.push({
          playerId: 'player-1',
          eventType: 'combat',
          details: {},
          timestamp: now + i,
          tick: i,
        });
      }
      trackBatch(profile, events);
      expect(profile.events.length).toBeLessThanOrEqual(MAX_PROFILE_EVENTS);
    });
  });

  describe('getRecentEvents', () => {
    it('should return all events when count >= length', () => {
      const profile = createProfile('player-1');
      const events: BehaviorEvent[] = [
        { playerId: 'player-1', eventType: 'combat', details: {}, timestamp: now, tick: 1 },
        { playerId: 'player-1', eventType: 'movement', details: {}, timestamp: now + 100, tick: 2 },
        { playerId: 'player-1', eventType: 'input', details: {}, timestamp: now + 200, tick: 3 },
      ];
      trackBatch(profile, events);
      const recent = getRecentEvents(profile, 10);
      expect(recent).toHaveLength(3);
      expect(recent).toEqual([events[0], events[1], events[2]]);
    });

    it('should return last N events', () => {
      const profile = createProfile('player-1');
      const events: BehaviorEvent[] = [
        { playerId: 'player-1', eventType: 'combat', details: {}, timestamp: now, tick: 1 },
        { playerId: 'player-1', eventType: 'movement', details: {}, timestamp: now + 100, tick: 2 },
        { playerId: 'player-1', eventType: 'input', details: {}, timestamp: now + 200, tick: 3 },
      ];
      trackBatch(profile, events);
      const recent = getRecentEvents(profile, 2);
      expect(recent).toHaveLength(2);
      expect(recent[0].eventType).toBe('movement');
      expect(recent[1].eventType).toBe('input');
    });

    it('should return a copy of events', () => {
      const profile = createProfile('player-1');
      profile.events.push({
        playerId: 'player-1',
        eventType: 'combat',
        details: {},
        timestamp: now,
        tick: 1,
      });
      const recent1 = getRecentEvents(profile, 1);
      recent1.push({
        playerId: 'player-1',
        eventType: 'combat',
        details: {},
        timestamp: now + 100,
        tick: 2,
      });
      // Original should not be affected
      expect(profile.events).toHaveLength(1);
    });
  });

  describe('getEventsByType', () => {
    it('should filter events by type', () => {
      const profile = createProfile('player-1');
      trackBatch(profile, [
        { playerId: 'player-1', eventType: 'combat', details: {}, timestamp: now, tick: 1 },
        { playerId: 'player-1', eventType: 'movement', details: {}, timestamp: now + 100, tick: 2 },
        { playerId: 'player-1', eventType: 'combat', details: {}, timestamp: now + 200, tick: 3 },
        { playerId: 'player-1', eventType: 'input', details: {}, timestamp: now + 300, tick: 4 },
      ]);
      const combatEvents = getEventsByType(profile, 'combat');
      expect(combatEvents).toHaveLength(2);
      combatEvents.forEach(e => expect(e.eventType).toBe('combat'));
    });

    it('should return empty array for unknown type', () => {
      const profile = createProfile('player-1');
      trackEvent(profile, {
        playerId: 'player-1',
        eventType: 'combat',
        details: {},
        timestamp: now,
        tick: 1,
      });
      const noEvents = getEventsByType(profile, 'aim');
      expect(noEvents).toHaveLength(0);
    });
  });

  describe('getEventTypeCount', () => {
    it('should return correct count for an event type', () => {
      const profile = createProfile('player-1');
      trackBatch(profile, [
        { playerId: 'player-1', eventType: 'combat', details: {}, timestamp: now, tick: 1 },
        { playerId: 'player-1', eventType: 'movement', details: {}, timestamp: now + 100, tick: 2 },
        { playerId: 'player-1', eventType: 'combat', details: {}, timestamp: now + 200, tick: 3 },
      ]);
      expect(getEventTypeCount(profile, 'combat')).toBe(2);
      expect(getEventTypeCount(profile, 'movement')).toBe(1);
      expect(getEventTypeCount(profile, 'input')).toBe(0);
    });
  });

  describe('resetProfile', () => {
    it('should clear events and flags', () => {
      const profile = createProfile('player-1');
      trackEvent(profile, {
        playerId: 'player-1',
        eventType: 'combat',
        details: {},
        timestamp: now,
        tick: 1,
      });
      profile.flags.push({
        playerId: 'player-1',
        flagType: 'suspicious',
        severity: 'LOW',
        evidence: 'test',
        timestamp: now,
        resolved: false,
      });
      resetProfile(profile);
      expect(profile.events).toHaveLength(0);
      expect(profile.flags).toHaveLength(0);
      expect(profile.lastUpdated).toBeDefined();
    });

    it('should preserve playerId and thresholds after reset', () => {
      const profile = createProfile('player-1', { maxAimDeltaPerTick: 25 });
      resetProfile(profile);
      expect(profile.playerId).toBe('player-1');
      expect(profile.thresholds.maxAimDeltaPerTick).toBe(25);
    });
  });

  describe('addFlag', () => {
    it('should add a flag to the profile', () => {
      const profile = createProfile('player-1');
      const flag: BehaviorFlag = {
        playerId: 'player-1',
        flagType: 'speed',
        severity: 'HIGH',
        evidence: 'Speed exceeded',
        timestamp: now,
        resolved: false,
      };
      addFlag(profile, flag);
      expect(profile.flags).toHaveLength(1);
      expect(profile.flags[0]).toEqual(flag);
    });

    it('should return the profile for chaining', () => {
      const profile = createProfile('player-1');
      const flag: BehaviorFlag = {
        playerId: 'player-1',
        flagType: 'speed',
        severity: 'LOW',
        evidence: 'test',
        timestamp: now,
        resolved: false,
      };
      expect(addFlag(profile, flag)).toBe(profile);
    });
  });
});
