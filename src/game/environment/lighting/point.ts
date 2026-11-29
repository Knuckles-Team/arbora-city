// <GAME-ENVIRONMENT-LIGHTING-R003>
// Point light system

import { type Color3, type Position3, type LightConfig } from '../types.js';

/** Counter for unique light IDs. */
let nextId = 0;

/** Active point lights keyed by ID. */
const pointLights: Map<number, LightConfig> = new Map();

/** Maximum number of active point lights. */
const MAX_POINT_LIGHTS = 50;

/**
 * Adds a point light at the given position.
 * @param position - The 3D position.
 * @param color - The light color.
 * @param intensity - The light intensity.
 * @param radius - The radius of effect.
 * @returns The light ID, or -1 if max reached.
 */
export function addPointLight(
  position: Position3,
  color: Color3,
  intensity: number,
  radius: number = 10.0,
): number {
  if (pointLights.size >= MAX_POINT_LIGHTS) {
    return -1;
  }
  const id = nextId++;
  pointLights.set(id, {
    type: 'point',
    color: { r: color.r, g: color.g, b: color.b },
    intensity: Math.max(0, intensity),
    position: { x: position.x, y: position.y, z: position.z },
    radius,
    enabled: true,
  });
  return id;
}

/**
 * Returns all active point lights.
 */
export function getPointLights(): LightConfig[] {
  return Array.from(pointLights.values());
}
