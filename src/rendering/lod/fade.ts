// GAME-RENDERING-LOD-R004 — LOD fading
// Fade between LOD levels for smooth transitions.

/** LOD fade state. */
export interface LODFadeState {
  /** Object identifier. */
  objectId: string;
  /** Current LOD index. */
  fromLevel: number;
  /** Target LOD index. */
  toLevel: number;
  /** Current fade progress [0, 1]. */
  progress: number;
  /** Fade duration in seconds. */
  duration: number;
  /** Whether the fade is active. */
  active: boolean;
}

/** Default fade duration in seconds. */
const DEFAULT_FADE_DURATION = 0.25;

/** Active fade animations keyed by object ID. */
const _fades: Map<string, LODFadeState> = new Map();

/**
 * Start a fade transition between LOD levels.
 * @param objectId - Object identifier.
 * @param fromLevel - Starting LOD index.
 * @param toLevel - Target LOD index.
 * @param duration - Fade duration in seconds.
 */
export function startLODFade(
  objectId: string,
  fromLevel: number,
  toLevel: number,
  duration: number = DEFAULT_FADE_DURATION,
): void {
  _fades.set(objectId, {
    objectId,
    fromLevel,
    toLevel,
    progress: 0,
    duration: Math.max(0.01, duration),
    active: true,
  });
}

/**
 * Update fade progress for all active fades.
 * @param deltaTime - Time since last frame in seconds.
 */
export function updateLODFades(deltaTime: number): void {
  for (const [objectId, fade] of _fades) {
    if (!fade.active) continue;

    fade.progress += deltaTime / fade.duration;

    if (fade.progress >= 1) {
      fade.progress = 1;
      fade.active = false;
    }
  }
}

/**
 * Get the current opacity factor for a LOD fade.
 * Uses ease-in-out for smooth transitions.
 * @param objectId - Object identifier.
 * @returns Opacity factor [0, 1] for the from-level.
 */
export function getLODFadeOpacity(objectId: string): number {
  const fade = _fades.get(objectId);
  if (!fade || !fade.active) return 1;

  const t = easeInOut(fade.progress);
  return 1 - t; // from-level fades out
}

/**
 * Get the fade state for an object, if any.
 * @param objectId - Object identifier.
 * @returns LODFadeState or null.
 */
export function getFadeState(objectId: string): LODFadeState | null {
  return _fades.get(objectId) ?? null;
}

/**
 * Check if an object is currently fading.
 * @param objectId - Object identifier.
 * @returns True if fading is active.
 */
export function isFading(objectId: string): boolean {
  const fade = _fades.get(objectId);
  return fade !== undefined && fade.active;
}

/**
 * Clear all fade animations.
 */
export function clearFades(): void {
  _fades.clear();
}

/**
 * Easing function: ease-in-out.
 * @param t - Normalized time [0, 1].
 * @returns Eased value.
 */
function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}
