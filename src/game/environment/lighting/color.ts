// <GAME-ENVIRONMENT-LIGHTING-R005>
// Light color control

import { type Color3 } from '../types.js';

/**
 * Sets the color of a light config in place.
 * @param light - The light config to modify.
 * @param color - The new color.
 */
export function setLightColor(light: { color: Color3 }, color: Color3): void {
  light.color.r = color.r;
  light.color.g = color.g;
  light.color.b = color.b;
}
