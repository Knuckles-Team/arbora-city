// Reorder the active objective list
// GAME-HUD-OBJECTIVES-R005

import { Objective } from '../types.ts';

/**
 * Reorder the active objective list.
 * The game reorders the active objective list.
 */
export function reorderObjectives(
  objectives: Objective[],
  direction: 'up' | 'down' | 'to',
  targetIndex?: number,
): Objective[] {
  const active = objectives
    .filter((obj) => !obj.complete)
    .sort((a, b) => a.order - b.order);

  if (direction === 'up' && active.length > 1) {
    const [first, ...rest] = active;
    rest.forEach((obj, i) => (obj.order = i + 1));
    active[0].order = 0;
    return objectives.map((obj) => {
      const reordered = active.find((o) => o.id === obj.id);
      return reordered ?? obj;
    });
  }

  if (direction === 'down' && active.length > 1) {
    const last = active.pop()!;
    active.forEach((obj, i) => (obj.order = i + 1));
    last.order = 0;
    return objectives.map((obj) => {
      const reordered = active.find((o) => o.id === obj.id) ?? last;
      return reordered ?? obj;
    });
  }

  if (direction === 'to' && targetIndex !== undefined) {
    active.forEach((obj, i) => (obj.order = i + 1));
    if (active.length > 0) {
      active[active.length - 1].order = 0;
    }
    return objectives.map((obj) => {
      const reordered = active.find((o) => o.id === obj.id);
      return reordered ?? obj;
    });
  }

  // Sort by order
  objectives.sort((a, b) => a.order - b.order);
  return objectives;
}

/**
 * Get the current ordering.
 */
export function getOrdering(objectives: Objective[]): { id: string; order: number }[] {
  return objectives
    .sort((a, b) => a.order - b.order)
    .map((obj) => ({ id: obj.id, order: obj.order }));
}
