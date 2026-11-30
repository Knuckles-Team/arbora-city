// Show objective progress bar
// GAME-HUD-OBJECTIVES-R002

import { Objective } from '../types.ts';

// Progress bar options for objectives
export interface ObjectiveProgressOptions {
  barHeight?: number;
  barWidth?: number;
  backgroundColor?: { r: number; g: number; b: number; a: number };
  progressBar?: { r: number; g: number; b: number; a: number };
  completeColor?: { r: number; g: number; b: number; a: number };
}

/**
 * Show a progress bar for the current objective.
 * The game shows a progress bar for the current objective.
 */
export function renderObjectiveProgress(
  objective: Objective,
  options?: ObjectiveProgressOptions,
): { value: number; bar: string; color: { r: number; g: number; b: number } } {
  const {
    barHeight = 6,
    barWidth = 200,
    backgroundColor = { r: 0, g: 0, b: 0, a: 0.5 },
    progressBar = { r: 0, g: 180, b: 255, a: 1.0 },
    completeColor = { r: 50, g: 200, b: 50, a: 1.0 },
  } = options ?? {};

  if (objective.complete) {
    return { value: 1.0, bar: 'full', color: { r: 50, g: 200, b: 50 } };
  }

  const displayValue = objective.progress;
  let color: { r: number; g: number; b: number };

  if (displayValue < 0.3) {
    color = { r: 255, g: 50, b: 50 };
  } else if (displayValue < 0.7) {
    color = { r: 255, g: 200, b: 50 };
  } else {
    color = { r: 50, g: 200, b: 50 };
  }

  return { value: displayValue, bar: `progress:${Math.round(displayValue * 100)}%`, color };
}

/**
 * Update objective progress.
 */
export function updateObjectiveProgress(
  objective: Objective,
  delta: number,
  maxProgress: number = 1.0,
): Objective {
  const newProgress = Math.max(0, Math.min(maxProgress, objective.progress + delta));
  const complete = newProgress >= maxProgress;
  return { ...objective, progress: newProgress, complete: complete || objective.complete };
}
