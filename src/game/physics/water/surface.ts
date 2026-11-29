// GAME-PHYSICS-WATER-R004 — Detect water surface level

/**
 * Determine whether a position is in water.
 *
 * @param positionY - Y position to check
 * @param waterSurfaceY - Water surface level
 * @returns Whether the position is in water
 */
export function detectWaterSurface(positionY: number, waterSurfaceY: number): boolean {
  return positionY < waterSurfaceY;
}
