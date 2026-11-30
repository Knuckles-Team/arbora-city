// Generate stairs connecting building floors
// GAME-BUILDINGS-STAIRS-R001

import { Staircase, Vector3 } from '../types.ts';

export interface StaircaseLayout {
  buildingId: string;
  fromFloor: number;
  toFloor: number;
  width: number;
  stepHeight: number;
  stepDepth: number;
  turn?: 'none' | 'quarter' | 'half';
}

/**
 * Generate building stairs.
 * The game generates stairs connecting building floors.
 */
export function generateStaircase(
  buildingId: string,
  fromFloor: number,
  toFloor: number,
  layout: StaircaseLayout,
): Staircase {
  const totalHeight = toFloor - fromFloor;
  const stepsPerFloor = 10;
  const totalSteps = stepsPerFloor * Math.abs(totalHeight);

  const staircase: Staircase = {
    id: `stairs-${buildingId}-${fromFloor}-${toFloor}`,
    buildingId,
    fromFloor,
    toFloor,
    position: { x: 0, y: fromFloor * 3, z: 0 },
    width: layout.width,
    steps: totalSteps,
    stepHeight: layout.stepHeight,
    stepDepth: layout.stepDepth,
    turn: layout.turn ?? 'none',
    active: true,
    direction: toFloor > fromFloor ? 'up' : 'down',
  };

  return staircase;
}

/**
 * Get all staircases for a building.
 */
export function getBuildingStaircases(
  staircases: Staircase[],
  buildingId: string,
): Staircase[] {
  return staircases.filter((s) => s.buildingId === buildingId);
}

/**
 * Get staircases going to a specific floor.
 */
export function getStaircasesToFloor(
  staircases: Staircase[],
  buildingId: string,
  targetFloor: number,
): Staircase[] {
  return staircases.filter(
    (s) => s.buildingId === buildingId && s.toFloor === targetFloor,
  );
}
