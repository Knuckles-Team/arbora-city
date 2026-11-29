// <GAME-ENVIRONMENT-LIGHTING-R004>
// Point light removal

/**
 * Removes a point light by ID.
 * @param pointLights - The map of point lights.
 * @param id - The light ID to remove.
 * @returns Whether the light was removed.
 */
export function removePointLight(pointLights: Map<number, { enabled: boolean }>, id: number): boolean {
  if (!pointLights.has(id)) {
    return false;
  }
  pointLights.get(id)!.enabled = false;
  pointLights.delete(id);
  return true;
}
