// Light interior rooms with ambient and point lights
// GAME-BUILDINGS-INTERIORS-R006

import { type Room } from '../types';

export interface LightConfig {
  ambientIntensity: number;
  pointLights: PointLightConfig[];
}

export interface PointLightConfig {
  position: { x: number; y: number; z: number };
  color: { r: number; g: number; b: number };
  intensity: number;
  range: number;
}

/**
 * Light interior rooms.
 * The game lights interior rooms with ambient and point lights.
 */
export function lightInteriorRoom(
  room: Room,
  config: LightConfig,
): Room {
  return {
    ...room,
    isLit: true,
    ambientLight: config.ambientIntensity,
    pointLights: config.pointLights.map((pl) => ({
      id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      position: pl.position,
      color: pl.color,
      intensity: pl.intensity,
      range: pl.range,
    })),
  };
}

/**
 * Turn off all lights in a room.
 */
export function turnOffLights(room: Room): Room {
  return {
    ...room,
    isLit: false,
    ambientLight: 0,
    pointLights: [],
  };
}

/**
 * Toggle a specific point light.
 */
export function togglePointLight(
  room: Room,
  lightId: string,
  enabled: boolean,
): Room {
  return {
    ...room,
    pointLights: room.pointLights.map((pl) =>
      pl.id === lightId ? { ...pl, enabled } : pl,
    ),
  };
}

/**
 * Dim the room.
 */
export function dimRoom(room: Room, factor: number): Room {
  const newAmbient = Math.max(0, room.ambientLight * factor);
  return {
    ...room,
    ambientLight: newAmbient,
  };
}
