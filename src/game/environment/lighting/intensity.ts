// <GAME-ENVIRONMENT-LIGHTING-R006>
// Light intensity control

/**
 * Sets the intensity of a light config in place.
 * @param light - The light config to modify.
 * @param intensity - The new intensity (>= 0).
 */
export function setLightIntensity(light: { intensity: number }, intensity: number): void {
  light.intensity = Math.max(0, intensity);
}
