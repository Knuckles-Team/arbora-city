// GAME-CRAFTING-ENGINE index
// Public API for the crafting engine module.

export {
  startCraft,
  hasIngredients,
  consumeIngredients,
  cancelCraft,
  getCraftSession,
  getPlayerCraftSessions,
  removeSession,
  getActiveSessionCount,
} from './start.js';

export {
  registerSession,
  advanceProgress,
  getProgress,
  isComplete,
  isCancelled,
  isInProgress,
  getRemainingTime,
  resetPlayerSessions,
} from './progress.js';

export {
  registerRecipe,
  registerSession as registerCompleteSession,
  completeCraft,
  getRecipeOutput,
  recipeExists,
  getAllRecipeIds,
} from './complete.js';

export {
  registerSession as registerCancelSession,
  cancelCraft as cancelCraftSession,
  isCancelled as isCraftCancelled,
  cleanupCancelled,
  getPlayerCancelledSessions,
} from './cancel.js';

export {
  setBatchLimit,
  batchCraft,
  resetBatchCount,
  getBatchCount,
  getBatchLimit,
  getAllBatchLimits,
} from './batch.js';
export type { BatchResult } from './batch.js';

export {
  consumeIngredients as consumeIngredientsEngine,
  hasIngredients as hasIngredientsEngine,
  reserveIngredients,
  releaseIngredients,
  calculateCost,
} from './consume.js';

export {
  registerStation,
  getStation,
  canCraftAtStation,
  isPlayerNearStation,
  isStationUsable,
  getAllStations,
  removeStation,
  setStationBroken,
} from './station.js';

export {
  registerSession as registerAccelerateSession,
  accelerateCraft,
  applyAccelerations,
  isAccelerated,
  getAcceleratedTime,
  clearAcceleration,
  getAccelerationMultiplier,
} from './accelerate.js';
