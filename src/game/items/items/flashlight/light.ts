// CITY-CRAFT-R005.9 — Add a point light for the flashlight
// spec: CITY-CRAFT-R005.9

import { type FlashlightState } from '../types.js';

import { dcos, dsin } from '../../../../engine/arch/detmath'
export interface LightSource {
  id: string;
  position: { x: number; y: number; z: number };
  color: { r: number; g: number; b: number };
  intensity: number;
  radius: number;
  isOn: boolean;
  direction: { x: number; y: number; z: number };
}

/**
 * Create a point light source for the flashlight.
 * Returns the light configuration for rendering.
 */
export function createFlashlightLight(
  position: { x: number; y: number; z: number },
  state: FlashlightState,
  heading: number, // degrees for direction
): LightSource {
  const rad = ((heading % 360) * Math.PI) / 180;
  return {
    id: `flashlight_${state.itemId}`,
    position,
    color: { r: 255, g: 255, b: 240 }, // warm white
    intensity: state.isOn ? 1.0 : 0.0,
    radius: state.lightRadius,
    isOn: state.isOn,
    direction: { x: -dsin(rad), y: dcos(rad), z: 0 },
  };
}

/**
 * Update an existing light source with the current flashlight state.
 */
export function updateLight(light: LightSource, state: FlashlightState): LightSource {
  return {
    ...light,
    intensity: state.isOn ? 1.0 : 0.0,
    isOn: state.isOn,
    radius: state.lightRadius,
  };
}

/** Check if a light source is active. */
export function isLightActive(light: LightSource): boolean {
  return light.isOn && light.intensity > 0;
}

/** Get the visibility distance of the flashlight light. */
export function getVisibilityRadius(state: FlashlightState): number {
  return state.lightRadius * (state.battery / 100); // Brightness fades with battery
}
