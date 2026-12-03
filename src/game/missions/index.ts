// GAME-MISSIONS — Mission system public API
// CITY-PROGRESSION-R001.1 through CITY-PROGRESSION-R001.4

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
} from './create';

export {
  acceptMission,
  getAcceptedMission,
  hasActiveMission,
  getActiveMissions,
  clearAcceptedMissions,
} from './accept';

export {
  updateObjective,
  getObjectiveProgress,
  areAllObjectivesComplete,
  getObjectiveStatus,
} from './track';

export {
  completeMission,
  isCompleted,
  getCompletion,
  clearCompletions,
  type MissionCompletion,
} from './complete';

export {
  grantRewards,
  getRewards,
  clearRewards,
  type PlayerRewards,
} from './reward';

export {
  displayMission,
  getMissionStatus,
  type MissionDisplay,
} from './status';

export {
  failMission,
  isFailed,
} from './fail';

export {
  listAvailableMissions,
  getMissionSummary,
  type MissionListItem,
} from './list';
