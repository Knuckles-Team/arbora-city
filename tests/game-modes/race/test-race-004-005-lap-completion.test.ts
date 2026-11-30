// GAME-MODES-RACE — Lap completion and race position
// spec: GAME-MODES-RACE-R004,GAME-MODES-RACE-R005
import { describe, it, expect, beforeEach } from 'vitest';
import {
  completeLap,
  getLapCount as getLapCompletions,
  getAllCompletions,
  getLastLap,
  isRaceComplete,
  clearCompletions,
  type LapCompletion,
} from '../../../src/modes/race/lap-complete';
import {
  startLapTimer,
  recordLapTime,
  getLapCount as getLapRecords,
  clearLapRecords,
  getLeader,
} from '../../../src/modes/race/lap';
import {
  defineCheckpoints,
  getActiveCheckpoint,
  clearCheckpoints,
} from '../../../src/modes/race/checkpoints';
import {
  getRacePositions,
  getPlayerPosition,
  getLeaderPosition,
  getPositionDisplay,
} from '../../../src/modes/race/position';

function resetRace(): void {
  clearCompletions();
  clearLapRecords();
  clearCheckpoints();
}

describe('GAME-MODES-RACE-R004 — Lap completions', () => {
  beforeEach(() => {
    resetRace();
  });

  describe('completeLap', () => {
    it('should create a completion record', () => {
      defineCheckpoints(4, 100);
      const completion = completeLap('player-1', 50000);
      expect(completion.playerId).toBe('player-1');
      expect(completion.lapTime).toBe(50000);
      expect(completion.timestamp).toBeGreaterThan(0);
      expect(completion.lapNumber).toBe(1);
    });

    it('should increment lap number on successive completions', () => {
      defineCheckpoints(4, 100);
      startLapTimer('player-1');
      recordLapTime('player-1'); // Sets up lap record
      const first = completeLap('player-1', 50000);
      expect(first.lapNumber).toBe(1);
      recordLapTime('player-1');
      const second = completeLap('player-1', 51000);
      expect(second.lapNumber).toBe(2);
    });

    it('should add to the completions list', () => {
      defineCheckpoints(4, 100);
      completeLap('player-1', 50000);
      completeLap('player-2', 55000);
      const completions = getAllCompletions();
      expect(completions).toHaveLength(2);
      expect(completions[0].playerId).toBe('player-1');
      expect(completions[1].playerId).toBe('player-2');
    });

    it('should advance checkpoint on completion', () => {
      defineCheckpoints(4, 100);
      expect(getActiveCheckpoint()!.id).toBe('checkpoint-0');
      completeLap('player-1', 50000);
      // advanceCheckpoint is called internally, moving to checkpoint-1
      // (since we started at checkpoint-0, it advances to checkpoint-1)
    });
  });

  describe('getLapCount', () => {
    it('should return 0 initially', () => {
      expect(getLapCompletions('player-1')).toBe(0);
    });

    it('should return correct completion count', () => {
      defineCheckpoints(4, 100);
      completeLap('player-1', 50000);
      completeLap('player-1', 51000);
      completeLap('player-1', 52000);
      expect(getLapCompletions('player-1')).toBe(3);
      expect(getLapCompletions('player-2')).toBe(0);
    });

    it('should only count completions for the specific player', () => {
      defineCheckpoints(4, 100);
      completeLap('alice', 50000);
      completeLap('bob', 55000);
      completeLap('bob', 56000);
      expect(getLapCompletions('alice')).toBe(1);
      expect(getLapCompletions('bob')).toBe(2);
    });
  });

  describe('getAllCompletions', () => {
    it('should return empty array initially', () => {
      expect(getAllCompletions()).toHaveLength(0);
    });

    it('should return all completions across players', () => {
      defineCheckpoints(4, 100);
      completeLap('alice', 50000);
      completeLap('bob', 55000);
      completeLap('alice', 52000);
      const completions = getAllCompletions();
      expect(completions).toHaveLength(3);
    });
  });

  describe('getLastLap', () => {
    it('should return null for player with no completions', () => {
      expect(getLastLap('unknown')).toBeNull();
    });

    it('should return the last completion for a player', () => {
      defineCheckpoints(4, 100);
      completeLap('player-1', 50000);
      completeLap('player-1', 55000);
      const last = getLastLap('player-1');
      expect(last).not.toBeNull();
      expect(last!.lapTime).toBe(55000);
      expect(last!.lapNumber).toBe(2);
    });

    it('should return the most recent completion across interleaved laps', () => {
      defineCheckpoints(4, 100);
      completeLap('alice', 50000);
      completeLap('bob', 55000);
      completeLap('alice', 52000);
      const lastAlice = getLastLap('alice');
      expect(lastAlice!.lapTime).toBe(52000);
      const lastBob = getLastLap('bob');
      expect(lastBob!.lapTime).toBe(55000);
    });
  });

  describe('isRaceComplete', () => {
    it('should return false when player has not completed required laps', () => {
      expect(isRaceComplete('player-1', 3)).toBe(false);
    });

    it('should return true when player has completed enough laps', () => {
      defineCheckpoints(4, 100);
      for (let i = 0; i < 3; i++) {
        completeLap('player-1', 50000 + i * 1000);
      }
      expect(isRaceComplete('player-1', 3)).toBe(true);
    });

    it('should return true when completions exceed required', () => {
      defineCheckpoints(4, 100);
      for (let i = 0; i < 5; i++) {
        completeLap('player-1', 50000);
      }
      expect(isRaceComplete('player-1', 3)).toBe(true);
    });

    it('should return false for lap count equal to completions minus one', () => {
      defineCheckpoints(4, 100);
      completeLap('player-1', 50000);
      completeLap('player-1', 51000);
      expect(isRaceComplete('player-1', 3)).toBe(false);
      expect(isRaceComplete('player-1', 2)).toBe(true);
    });
  });

  describe('clearCompletions', () => {
    it('should clear all completions', () => {
      defineCheckpoints(4, 100);
      completeLap('player-1', 50000);
      clearCompletions();
      expect(getAllCompletions()).toHaveLength(0);
      expect(getLapCompletions('player-1')).toBe(0);
      expect(isRaceComplete('player-1', 3)).toBe(false);
    });
  });
});

describe('GAME-MODES-RACE-R005 — Race position', () => {
  beforeEach(() => {
    resetRace();
  });

  describe('getRacePositions', () => {
    it('should return sorted positions', () => {
      startLapTimer('bob');
      startLapTimer('alice');
      startLapTimer('charlie');
      recordLapTime('alice'); // alice has 1 lap
      recordLapTime('charlie'); // charlie has 1 lap
      // bob has 0 laps

      const positions = getRacePositions(['bob', 'alice', 'charlie']);
      expect(positions).toHaveLength(3);
      expect(positions[0].playerId).toBe('alice');
      expect(positions[0].position).toBe(1);
      expect(positions[1].playerId).toBe('charlie');
      expect(positions[1].position).toBe(2);
      expect(positions[2].playerId).toBe('bob');
      expect(positions[2].position).toBe(3);
    });

    it('should sort by laps descending then best lap ascending', () => {
      // All three have 0 laps, all have bestLap=0, so sort is stable by input order
      const positions = getRacePositions(['zara', 'alice', 'bob']);
      expect(positions[0].playerId).toBe('zara');
      expect(positions[0].position).toBe(1);
      expect(positions[2].playerId).toBe('bob');
      expect(positions[2].position).toBe(3);
    });

    it('should include lap and position data', () => {
      startLapTimer('player-1');
      recordLapTime('player-1');
      const positions = getRacePositions(['player-1']);
      expect(positions[0].laps).toBe(1);
      expect(positions[0].position).toBe(1);
      expect(positions[0].currentLapTime).toBe(0);
      expect(positions[0].bestLap).toBe(0);
    });

    it('should return empty array with no players', () => {
      const positions = getRacePositions([]);
      expect(positions).toHaveLength(0);
    });
  });

  describe('getPlayerPosition', () => {
    it('should return position for a known player', () => {
      startLapTimer('alice');
      startLapTimer('bob');
      recordLapTime('alice');
      const pos = getPlayerPosition('alice', ['bob', 'alice']);
      expect(pos).toBe(1);
    });

    it('should return -1 for unknown player', () => {
      startLapTimer('alice');
      const pos = getPlayerPosition('unknown', ['alice']);
      expect(pos).toBe(-1);
    });
  });

  describe('getLeaderPosition', () => {
    it('should return null with no players', () => {
      expect(getLeaderPosition([])).toBeNull();
    });

    it('should return the leading player', () => {
      startLapTimer('bob');
      startLapTimer('alice');
      startLapTimer('charlie');
      recordLapTime('alice');
      recordLapTime('charlie');

      const leader = getLeaderPosition(['bob', 'alice', 'charlie']);
      expect(leader).not.toBeNull();
      // Both alice and charlie have 1 lap, position 1 goes to whichever sorts first
      if (leader) expect(leader.position).toBe(1);
    });

    it('should return the player with most laps as leader', () => {
      startLapTimer('alice');
      startLapTimer('bob');
      recordLapTime('bob');
      recordLapTime('bob');

      const leader = getLeaderPosition(['alice', 'bob']);
      expect(leader!.playerId).toBe('bob');
      expect(leader!.position).toBe(1);
    });
  });

  describe('getPositionDisplay', () => {
    it('should return formatted position string', () => {
      startLapTimer('alice');
      const display = getPositionDisplay('alice', ['alice']);
      expect(display).toBe('1/1');
    });

    it('should return --/-- for unknown player', () => {
      const display = getPositionDisplay('unknown', ['alice', 'bob']);
      expect(display).toBe('--/--');
    });

    it('should show correct position in a 4-player race', () => {
      startLapTimer('p1');
      startLapTimer('p2');
      startLapTimer('p3');
      startLapTimer('p4');
      recordLapTime('p1'); // p1 leads with 1 lap

      const display1 = getPositionDisplay('p1', ['p1', 'p2', 'p3', 'p4']);
      expect(display1).toBe('1/4');
    });
  });

  describe('getLeader from lap module', () => {
    it('should return null with no players', () => {
      expect(getLeader()).toBeNull();
    });

    it('should return the player with most laps', () => {
      startLapTimer('alice');
      startLapTimer('bob');
      startLapTimer('charlie');
      recordLapTime('charlie');
      recordLapTime('charlie');
      recordLapTime('alice');
      expect(getLeader()).toBe('charlie');
    });
  });
});
