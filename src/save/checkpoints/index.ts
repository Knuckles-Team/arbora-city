// <GAME-SAVE-CHECKPOINTS>-index
export {
  createCheckpoint,
  getCheckpointsForSlot,
  countCheckpointsForSlot,
  checkpointExists,
  removeCheckpoint,
  clearCheckpointsForSlot,
  MAX_CHECKPOINTS,
} from './create.js';

export { loadCheckpoint, loadCheckpointByIndex } from './load.js';

export {
  createCheckpointMarker,
  getMarker,
  getAllMarkers,
  setMarkerVisible,
  removeMarker,
  clearMarkers,
} from './marker.js';

export {
  registerRule,
  shouldAutoCheckpoint,
  triggerAutoCheckpoint,
  initDefaultRules,
  getAllRules,
  AutoCheckpointEvent,
} from './auto.js';
