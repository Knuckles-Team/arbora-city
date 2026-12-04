// CITY-RENDER-R004.2 — Cloud rendering in the sky

import { dsin } from '../../../engine/arch/detmath'
/**
 * A cloud layer in the sky.
 */
export interface CloudLayer {
  /** Altitude level [0, 1]: 0 = ground, 1 = zenith. */
  altitude: number;
  /** Opacity [0, 1]. */
  opacity: number;
  /** Speed in world units per second. */
  speedX: number;
  speedZ: number;
  /** Number of cloud puffs in the layer. */
  puffCount: number;
  /** Average puff size. */
  puffSize: number;
}

/**
 * Cloud state.
 */
export interface CloudState {
  /** Active cloud layers. */
  layers: CloudLayer[];
  /** Whether the cloud layer is visible. */
  visible: boolean;
  /** Cloud cover percentage [0, 1]. */
  cover: number;
}

/**
 * Create a default cloud state.
 */
export function createCloudState(): CloudState {
  return {
    layers: [
      { altitude: 0.3, opacity: 0.4, speedX: 0.5, speedZ: 0.2, puffCount: 8, puffSize: 20 },
      { altitude: 0.5, opacity: 0.3, speedX: 0.3, speedZ: -0.1, puffCount: 5, puffSize: 30 },
    ],
    visible: true,
    cover: 0.3,
  };
}

/**
 * Update cloud positions over time.
 */
export function updateClouds(state: CloudState, deltaTime: number): CloudState {
  if (!state.visible) return state;

  for (const layer of state.layers) {
    const t = (Date.now() * 0.001) % (Math.PI * 2);
    layer.opacity += deltaTime * 0.01 * dsin(t);
    layer.opacity = Math.max(0.1, Math.min(1, layer.opacity));
  }

  return state;
}

/**
 * Set cloud cover percentage.
 */
export function setCloudCover(state: CloudState, cover: number): void {
  state.cover = Math.max(0, Math.min(1, cover));
  for (const layer of state.layers) {
    layer.opacity = cover * 0.5;
  }
}

/**
 * Check if it is cloudy (cover > 0.5).
 */
export function isCloudy(state: CloudState): boolean {
  return state.cover > 0.5;
}
