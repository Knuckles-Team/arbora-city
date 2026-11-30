// GAME-MODES-RACE-R001 — Start a race game mode
// spec: GAME-MODES-RACE-R001
import { describe, it, expect, beforeEach } from 'vitest';
import {
  startRaceMatch,
  getRaceState,
  getElapsedTime,
  resetRace,
  type RaceSettings,
  type RaceMatchState,
} from '../../../src/modes/race/start';
import { clearCheckpoints } from '../../../src/modes/race/checkpoints';
import { clearLapRecords } from '../../../src/modes/race/lap';
import { clearCompletions } from '../../../src/modes/race/lap-complete';
import { resetEndState } from '../../../src/modes/race/end';

function resetAllRaceState(): void {
  resetRace();
  clearCheckpoints();
  clearLapRecords();
  clearCompletions();
  resetEndState();
}

describe('GAME-MODES-RACE-R001 — Race start', () => {
  beforeEach(() => {
    resetAllRaceState();
  });

  describe('startRaceMatch', () => {
    it('should start the race and return active state', () => {
      const state = startRaceMatch();
      expect(state.status).toBe('active');
      expect(state.settings).toBeDefined();
      expect(state.startTime).toBeGreaterThan(0);
    });

    it('should use default settings when no config provided', () => {
      const state = startRaceMatch();
      expect(state.settings.lapsRequired).toBe(3);
      expect(state.settings.timeLimitMs).toBe(300000);
      expect(state.settings.checkpoints).toBe(5);
    });

    it('should merge custom settings', () => {
      const settings: Partial<RaceSettings> = { lapsRequired: 10, timeLimitMs: 600000 };
      const state = startRaceMatch(settings);
      expect(state.settings.lapsRequired).toBe(10);
      expect(state.settings.timeLimitMs).toBe(600000);
      // Unspecified should keep defaults
      expect(state.settings.checkpoints).toBe(5);
    });

    it('should set lapCount to 0', () => {
      const state = startRaceMatch();
      expect(state.lapCount).toBe(0);
    });
  });

  describe('getRaceState', () => {
    it('should return idle state before starting', () => {
      const state = getRaceState();
      expect(state.status).toBe('idle');
    });

    it('should return active state after starting', () => {
      startRaceMatch();
      const state = getRaceState();
      expect(state.status).toBe('active');
    });

    it('should return the same state reference', () => {
      const state = startRaceMatch();
      expect(getRaceState()).toBe(state);
    });
  });

  describe('getElapsedTime', () => {
    it('should return non-negative elapsed time after start', () => {
      startRaceMatch();
      const elapsed = getElapsedTime();
      expect(elapsed).toBeGreaterThanOrEqual(0);
    });

    it('should return elapsed time since start', () => {
      startRaceMatch();
      const before = Date.now();
      const elapsed = getElapsedTime();
      expect(elapsed).toBeGreaterThanOrEqual(0);
      expect(elapsed).toBeLessThanOrEqual(Date.now() - before + 100);
    });

    it('should increase over time', () => {
      startRaceMatch();
      const before = getElapsedTime();
      // Small delay to ensure time passes
      for (let i = 0; i < 1_000_000; i++) { /* spin */ }
      const after = getElapsedTime();
      expect(after).toBeGreaterThan(before);
    });
  });

  describe('resetRace', () => {
    it('should reset state back to idle', () => {
      startRaceMatch();
      expect(getRaceState().status).toBe('active');
      resetRace();
      expect(getRaceState().status).toBe('idle');
    });

    it('should reset startTime to 0', () => {
      startRaceMatch();
      expect(getRaceState().startTime).toBeGreaterThan(0);
      resetRace();
      expect(getRaceState().startTime).toBe(0);
    });

    it('should reset lapCount to 0', () => {
      startRaceMatch();
      resetRace();
      expect(getRaceState().lapCount).toBe(0);
    });

    it('should allow restart after reset', () => {
      startRaceMatch();
      resetRace();
      const newState = startRaceMatch({ lapsRequired: 5 });
      expect(newState.status).toBe('active');
      expect(newState.settings.lapsRequired).toBe(5);
    });
  });

  describe('match state lifecycle', () => {
    it('should transition from idle to active', () => {
      expect(getRaceState().status).toBe('idle');
      startRaceMatch();
      expect(getRaceState().status).toBe('active');
    });
  });
});
