// GAME-RENDERING-DOF-R002 — Aperture setting
// Set the aperture size for depth of field.

/** Aperture configuration for depth of field. */
export interface DOFApertureConfig {
  /** f-stop value. Lower = shallower depth of field. */
  fStop: number;
  /** Minimum f-stop. */
  minFStop: number;
  /** Maximum f-stop. */
  maxFStop: number;
  /** Lens focal length in mm. */
  focalLengthMM: number;
}

const DEFAULT_APERTURE: DOFApertureConfig = {
  fStop: 2.8,
  minFStop: 1.4,
  maxFStop: 16.0,
  focalLengthMM: 50,
};

let _config: DOFApertureConfig = { ...DEFAULT_APERTURE };

/**
 * Set the aperture f-stop.
 * @param fStop - f-stop value.
 * @param focalLengthMM - Optional focal length.
 */
export function setDOFAperture(fStop: number, focalLengthMM: number = 50): void {
  _config.fStop = clamp(fStop, _config.minFStop, _config.maxFStop);
  _config.focalLengthMM = focalLengthMM;
}

/** Get the current aperture configuration. */
export function getDOFAperture(): DOFApertureConfig {
  return { ..._config };
}

/**
 * Get the depth of field range for the current aperture.
 * Returns [nearLimit, farLimit] where objects are in focus.
 * @param focalDistance - The focal plane distance.
 * @returns [near, far] focus range.
 */
export function getDOFRange(focalDistance: number): [number, number] {
  // Simplified DOF range calculation based on f-stop
  // Lower f-stop → narrower range (more blur outside focus plane)
  const dofFactor = 1 / _config.fStop;
  const range = _config.focalLengthMM * dofFactor * 2;

  const near = Math.max(_config.minFStop, focalDistance - range);
  const far = focalDistance + range;

  return [near, far];
}

/**
 * Compute blur circle diameter for a given distance.
 * @param distance - Object distance from camera.
 * @param focalDistance - Current focal plane.
 * @returns Diameter in pixels (0 = in focus).
 */
export function computeBlurCircleDiameter(
  distance: number,
  focalDistance: number,
): number {
  const dofRange = _config.maxFStop / _config.fStop;
  const distanceDiff = Math.abs(distance - focalDistance);
  // Blur circle proportional to distance deviation from focal plane
  return distanceDiff * dofFactor(focalDistance) / 100;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function dofFactor(focalDistance: number): number {
  return Math.abs(focalDistance) / (_config.focalLengthMM * _config.fStop * 0.01 + 0.001);
}
