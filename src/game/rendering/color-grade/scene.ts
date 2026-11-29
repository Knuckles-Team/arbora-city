// GAME-RENDERING-COLOR-R003 — Scene color
// Set per-scene color overrides for color grading.

/** A scene color override. */
export interface SceneColorOverride {
  /** Scene identifier. */
  sceneId: string;
  /** Red tint (0-255). */
  r: number;
  /** Green tint (0-255). */
  g: number;
  /** Blue tint (0-255). */
  b: number;
  /** Saturation multiplier. */
  saturation: number;
}

/** Current scene color overrides keyed by scene ID. */
const _overrides: Map<string, SceneColorOverride> = new Map();

/** Default scene color (no override). */
const DEFAULT_SCENE_COLOR: SceneColorOverride = {
  sceneId: 'default',
  r: 255,
  g: 255,
  b: 255,
  saturation: 1.0,
};

/**
 * Set a color override for a scene.
 * @param sceneId - Scene identifier.
 * @param r - Red channel (0-255).
 * @param g - Green channel (0-255).
 * @param b - Blue channel (0-255).
 * @param saturation - Saturation multiplier.
 */
export function setSceneColor(
  sceneId: string,
  r: number,
  g: number,
  b: number,
  saturation: number = 1.0,
): void {
  _overrides.set(sceneId, { sceneId, r: clamp(r, 0, 255), g: clamp(g, 0, 255), b: clamp(b, 0, 255), saturation });
}

/** Remove a scene color override. */
export function removeSceneColor(sceneId: string): void {
  _overrides.delete(sceneId);
}

/** Get the current override for a scene, or default. */
export function getSceneColor(sceneId: string): SceneColorOverride {
  return _overrides.get(sceneId) ?? DEFAULT_SCENE_COLOR;
}

/**
 * Apply the scene color override to a pixel.
 * @param sceneId - The current scene.
 * @param r - Original red.
 * @param g - Original green.
 * @param b - Original blue.
 * @returns Adjusted RGB.
 */
export function applySceneColor(
  sceneId: string,
  r: number,
  g: number,
  b: number,
): [number, number, number] {
  const override = _overrides.get(sceneId) ?? DEFAULT_SCENE_COLOR;

  // Convert to normalized, apply saturation, then re-tint
  const nr = r / 255;
  const ng = g / 255;
  const nb = b / 255;

  const gray = 0.299 * nr + 0.587 * ng + 0.114 * nb;
  const sr = gray + (nr - gray) * override.saturation;
  const sg = gray + (ng - gray) * override.saturation;
  const sb = gray + (nb - gray) * override.saturation;

  const or_ = sr * (override.r / 255);
  const og = sg * (override.g / 255);
  const ob = sb * (override.b / 255);

  return [
    clamp(Math.round(or_ * 255), 0, 255),
    clamp(Math.round(og * 255), 0, 255),
    clamp(Math.round(ob * 255), 0, 255),
  ];
}

/**
 * Get all scene overrides.
 */
export function getAllSceneOverrides(): SceneColorOverride[] {
  return Array.from(_overrides.values());
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
