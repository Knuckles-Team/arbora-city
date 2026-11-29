// GAME-MODES-RACE — Race game mode public API
// GAME-MODES-RACE-R001 through GAME-MODES-RACE-R006

export {
  startRaceMatch,
  getRaceState,
  getElapsedTime,
  resetRace,
  type RaceSettings,
  type RaceMatchState,
} from './start';

export {
  defineCheckpoints,
  getCheckpoints,
  getActiveCheckpoint,
  advanceCheckpoint,
  isNearCheckpoint,
  getCheckpointCount,
  clearCheckpoints,
  type RaceCheckpoint,
} from './checkpoints';

export {
  startLapTimer,
  recordLapTime,
  getBestLapTime,
  getCurrentLapTime,
  getLapCount,
  getAllLapRecords,
  getLeader,
  clearLapRecords,
  type PlayerLapRecord,
} from './lap';

export {
  completeLap,
  getLapCount as getLapCompletions,
  getAllCompletions,
  getLastLap,
  isRaceComplete,
  clearCompletions,
  type LapCompletion,
} from './lap-complete';

export {
  getRacePositions,
  getPlayerPosition,
  getLeaderPosition,
  getPositionDisplay,
  type RacePositionEntry,
} from './position';

export {
  endRace,
  checkEndCondition,
  getEndState,
  isMatchEnded,
  getWinner,
  getResults,
  resetEndState,
  type RaceEndState,
} from './end';
