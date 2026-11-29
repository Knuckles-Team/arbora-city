// GAME-CITY-PARKS-R005

import { type CityPark } from './place.js';
import { type ParkObject } from './objects.js';

/** Rendered park visual configuration. */
export interface ParkRenderConfig {
  /** Base color for park ground. */
  groundColor: string;
  /** Ambient light multiplier (0..1). */
  ambientLight: number;
  /** Fog color for park atmosphere. */
  fogColor: string;
  /** Whether particles (leaves, water spray) are active. */
  particlesActive: boolean;
}

/**
 * Get the render configuration for a park based on its type.
 * @param park - The park to render.
 * @returns Visual configuration for rendering.
 */
export function getRenderConfig(park: CityPark): ParkRenderConfig {
  const configs: Record<number, ParkRenderConfig> = {
    [0]: { // Playground
      groundColor: '#4CAF50',
      ambientLight: 0.8,
      fogColor: '#FFFFFF',
      particlesActive: false,
    },
    [1]: { // Garden
      groundColor: '#8BC34A',
      ambientLight: 0.9,
      fogColor: '#FFF8E1',
      particlesActive: true,
    },
    [2]: { // Sports field
      groundColor: '#388E3C',
      ambientLight: 1.0,
      fogColor: '#FFFFFF',
      particlesActive: false,
    },
    [3]: { // Lake park
      groundColor: '#2E7D32',
      ambientLight: 0.7,
      fogColor: '#E0F7FA',
      particlesActive: true,
    },
    [4]: { // Forest
      groundColor: '#1B5E20',
      ambientLight: 0.5,
      fogColor: '#E8F5E9',
      particlesActive: true,
    },
  };

  return configs[park.type] || configs[0];
}

/**
 * Calculate the render complexity of a park based on its objects and visitors.
 * Returns a score used to determine LOD level.
 * @param park - The park.
 * @param objects - Park objects.
 * @returns Complexity score (higher = more detail needed).
 */
export function getRenderComplexity(park: CityPark, objects: ParkObject[]): number {
  const baseScore = park.radius;
  const objectScore = objects.filter(o => o.parkId === park.id).length * 0.5;
  const visitorScore = park.visitorCount * 0.1;
  return baseScore + objectScore + visitorScore;
}

/**
 * Check if a park should be rendered at full detail.
 */
export function shouldRenderFullDetail(park: CityPark, objects: ParkObject[], lodDistance: number): boolean {
  const complexity = getRenderComplexity(park, objects);
  return complexity > lodDistance * 0.3;
}

/**
 * Get the dominant color for a park (used for minimap rendering).
 */
export function getDominantColor(park: CityPark): string {
  switch (park.type) {
    case 0: return '#4CAF50'; // Playground
    case 1: return '#8BC34A'; // Garden
    case 2: return '#388E3C'; // Sports field
    case 3: return '#2196F3'; // Lake park
    case 4: return '#1B5E20'; // Forest
    default: return '#4CAF50';
  }
}
