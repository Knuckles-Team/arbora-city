// GAME-MISSIONS — Mission system public API
// GAME-MISSIONS-R001 through GAME-MISSIONS-R008

export {
  createMission,
  getMission,
  getAvailableMissions,
  getAllMissions,
  removeMission,
  clearMissions,
  type Mission,
  type MissionObjective,
  type MissionReward,
} from './create.ts';

export {
  acceptMission,
  getAcceptedMission,
  hasActiveMission,
  getActiveMissions,
  clearAcceptedMissions,
} from './accept.ts';

export {
  updateObjective,
  getObjectiveProgress,
  areAllObjectivesComplete,
  getObjectiveStatus,
} from './track.ts';

export {
  completeMission,
  isCompleted,
  getCompletion,
  clearCompletions,
  type MissionCompletion,
} from './complete.ts';

export {
  grantRewards,
  getRewards,
  clearRewards,
  type PlayerRewards,
} from './reward.ts';

export {
  displayMission,
  getMissionStatus,
  type MissionDisplay,
} from './status.ts';

export {
  failMission,
  isFailed,
} from './fail.ts';

export {
  listAvailableMissions,
  getMissionSummary,
  type MissionListItem,
} from './list.ts';
