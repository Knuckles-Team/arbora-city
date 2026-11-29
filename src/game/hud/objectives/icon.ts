// Show objective type icon
// GAME-HUD-OBJECTIVES-R003

import { type Objective } from '../types';

/**
 * Icon identifiers for objective types.
 */
export const ObjectiveTypeIcons: Record<string, string> = {
  combat: '⚔',
  explore: '🗺',
  rescue: '👤',
  escort: '🛡',
  delivery: '📦',
  elimination: '✕',
  capture: '⚑',
  defense: '🏰',
  puzzle: '?',
  race: '🏁',
  default: '●',
};

/**
 * Show an icon representing the objective type.
 * The game shows an icon representing the objective type.
 */
export function renderObjectiveIcon(objective: Objective): string {
  if (objective.complete) return '✓';
  if (objective.icon) return objective.icon;
  return ObjectiveTypeIcons[objective.type] ?? ObjectiveTypeIcons.default;
}

/**
 * Get the icon color for an objective type.
 */
export function getObjectiveIconColor(objective: Objective): { r: number; g: number; b: number } {
  if (objective.complete) return { r: 50, g: 200, b: 50 };
  switch (objective.type) {
    case 'combat':
      return { r: 255, g: 50, b: 50 };
    case 'explore':
      return { r: 50, g: 150, b: 255 };
    case 'rescue':
      return { r: 255, g: 200, b: 50 };
    case 'escort':
      return { r: 50, g: 255, b: 150 };
    default:
      return { r: 200, g: 200, b: 200 };
  }
}
