// GAME-RENDERING-AA-R003 — AA performance monitoring
// Monitor the performance impact of the selected anti-aliasing method.

import { getAAType, AAType } from './type.js';

/** Performance metrics for an AA frame. */
export interface AAFramesStats {
  /** Time spent in AA pass in milliseconds. */
  elapsedMs: number;
  /** Memory bytes allocated for the AA buffer. */
  memoryBytes: number;
  /** Whether the AA pass completed within the frame budget. */
  withinBudget: boolean;
}

/** Frame time budget for the AA pass. */
const FRAME_BUDGET_MS = 16.67; // ~60fps budget

/** AA performance state. */
interface AAMonitorState {
  currentFrameMs: number;
  frameCount: number;
  totalMs: number;
  overBudgetCount: number;
}

const _state: AAMonitorState = {
  currentFrameMs: 0,
  frameCount: 0,
  totalMs: 0,
  overBudgetCount: 0,
};

/**
 * Record the start of an AA frame.
 * @returns A stop function that records the elapsed time.
 */
export function startFrame(): () => void {
  const startTime = performance.now?.() ?? 0;
  return (): void => {
    const elapsed = (performance.now?.() ?? 0) - startTime;
    _state.currentFrameMs = elapsed;
    _state.frameCount++;
    _state.totalMs += elapsed;
    if (elapsed > FRAME_BUDGET_MS) {
      _state.overBudgetCount++;
    }
  };
}

/**
 * Get current frame stats for the AA pass.
 */
export function getFrameStats(): AAFramesStats {
  const config = getAAType();
  // Estimate memory based on resolution (assumed 1920x1080 base)
  const basePixels = 1920 * 1080 * 4;
  const memoryBytes = basePixels * (config.type === AAType.None ? 1 : config.samples + 1);

  return {
    elapsedMs: _state.currentFrameMs,
    memoryBytes,
    withinBudget: _state.currentFrameMs <= FRAME_BUDGET_MS,
  };
}

/**
 * Get average AA performance over the session.
 */
export function getAverageStats(): AAFramesStats {
  if (_state.frameCount === 0) {
    return { elapsedMs: 0, memoryBytes: 0, withinBudget: true };
  }
  const avg = _state.totalMs / _state.frameCount;
  return {
    elapsedMs: avg,
    memoryBytes: getFrameStats().memoryBytes,
    withinBudget: avg <= FRAME_BUDGET_MS,
  };
}

/**
 * Get the hit rate: percentage of frames within the AA budget.
 */
export function getHitRate(): number {
  if (_state.frameCount === 0) return 1.0;
  return 1 - _state.overBudgetCount / _state.frameCount;
}
