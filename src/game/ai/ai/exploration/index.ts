// AI Exploration — Public API

export {
  type ExplorationState,
  type TerrainType,
  type ExplorationPoint,
  type ExplorationZone,
  type ExplorationResult,
} from './types.js';
export { exploreZone, generatePoints, calcZoneSafety } from './explore.js';
