// AI Cover — Public API

export {
  type CoverType,
  type CoverStatus,
  type CoverPoint,
  type CoverSelectionResult,
  type CoverEvaluationParams,
} from './cover.js';
export { selectBestCover, evaluateCoverSituational, isExposed } from './select.js';
export { initCoverState, updateCoverState, getCoverQuality, shouldAbandonCover, type ActiveCoverState } from './manage.js';
