// GAME-MODES-KING-OF-HILL-R006 — Move the active hill after capture

import { getHills, type KOTHill } from './hill';

/**
 * Switch hills after capture.
 * GAME-MODES-KING-OF-HILL-R006
 */
export function switchHill(): KOTHill | null {
  const hillsArr = getHills();
  const currentIndex = hillsArr.findIndex(h => h.active);

  // Move to next active hill (circular)
  const nextIndex = (currentIndex + 1) % hillsArr.length;
  if (nextIndex === 0 && hillsArr.length > 1) {
    // All hills have been visited, reset
  }

  // Deactivate current, activate next
  if (currentIndex >= 0) {
    hillsArr[currentIndex].active = false;
  }
  hillsArr[nextIndex].active = true;

  return hillsArr[nextIndex];
}

/**
 * Get the next hill to activate.
 */
export function getNextHill(): KOTHill | null {
  const hillsArr = getHills();
  const currentIndex = hillsArr.findIndex(h => h.active);
  const nextIndex = (currentIndex + 1) % hillsArr.length;
  return hillsArr[nextIndex];
}

/**
 * Get all hill positions for the HUD.
 */
export function getAllHillPositions(): Array<{ id: string; position: { x: number; z: number }; active: boolean; radius: number }> {
  return getHills().map(h => ({
    id: h.id,
    position: { x: h.position.x, z: h.position.z },
    active: h.active,
    radius: h.radius,
  }));
}

/**
 * Set all hills active (for testing).
 */
export function activateAllHills(): void {
  getHills().forEach(h => h.active = true);
}
