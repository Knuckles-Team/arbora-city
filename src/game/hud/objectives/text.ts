// Display objective text on the HUD
// GAME-HUD-OBJECTIVES-R001

import { type Objective } from '../types';

export interface ObjectiveTextOptions {
  fontSize?: number;
  maxWidth?: number;
  padding?: number;
  backgroundColor?: { r: number; g: number; b: number; a: number };
  textColor?: { r: number; g: number; b: number; a: number };
  completeColor?: { r: number; g: number; b: number; a: number };
}

/**
 * Display objective text on the HUD.
 * The game displays objective text on the HUD.
 */
export function renderObjectiveText(
  objectives: Objective[],
  activeIndex: number,
  options?: ObjectiveTextOptions,
): string {
  const {
    fontSize = 16,
    maxWidth = 300,
  } = options ?? {};

  if (activeIndex < 0 || activeIndex >= objectives.length) {
    return '';
  }

  const active = objectives[activeIndex];
  const prefix = active.complete ? '[✓] ' : '[ ] ';
  let text = `${prefix}${active.text}`;

  // Truncate if too wide
  if (text.length > Math.floor(maxWidth / (fontSize * 0.6))) {
    text = text.substring(0, Math.floor(maxWidth / (fontSize * 0.6)) - 3) + '...';
  }

  return text;
}

/**
 * Get the full list of objective text lines.
 */
export function getAllObjectiveTexts(objectives: Objective[]): string[] {
  return objectives
    .sort((a, b) => a.order - b.order)
    .map((obj) => {
      const prefix = obj.complete ? '[✓]' : '[ ]';
      return `${prefix} ${obj.text}`;
    });
}

/**
 * Count active (non-complete) objectives.
 */
export function countActiveObjectives(objectives: Objective[]): number {
  return objectives.filter((obj) => !obj.complete).length;
}
